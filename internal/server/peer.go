package server

import (
	"context"
	"encoding/json"
	"log/slog"
	"net/http"
	"sync"
	"time"

	"github.com/coder/websocket"

	"github.com/thirathawat/undercover-club/internal/game"
	"github.com/thirathawat/undercover-club/internal/protocol"
)

const (
	maxMessageBytes = 16 << 10
	writeTimeout    = 5 * time.Second
	// outboxSize is how many messages a slow phone may fall behind.
	outboxSize = 32

	maxRequestsPerWindow = 40
	requestWindow        = 10 * time.Second
)

var errTooManyRequests = game.Error{Code: "TOO_MANY_REQUESTS"}

// peer is one connected phone.
type peer struct {
	outbox chan []byte
	cancel context.CancelFunc
	// seat is nil until the phone enters a room. Server.mu guards it.
	seat *seat
}

type seat struct {
	room     *game.Room
	playerID game.PlayerID
}

func (s *Server) serveSocket(w http.ResponseWriter, r *http.Request) {
	ctx, cancel := context.WithCancel(s.ctx)
	defer cancel()
	p := &peer{outbox: make(chan []byte, outboxSize), cancel: cancel}
	if !s.register(p) {
		http.Error(w, "The server is full. Try again later.", http.StatusServiceUnavailable)
		return
	}
	defer s.unregister(p)

	conn, err := websocket.Accept(w, r, nil)
	if err != nil {
		slog.Debug("accept connection", "error", err)
		return
	}
	conn.SetReadLimit(maxMessageBytes)

	var writing sync.WaitGroup
	writing.Go(func() {
		defer cancel()
		s.writeMessages(ctx, conn, p.outbox)
	})
	s.readRequests(ctx, conn, p)
	cancel()
	writing.Wait()
	if err := conn.CloseNow(); err != nil {
		slog.Debug("close connection", "error", err)
	}
}

// register admits a phone unless the server is full or closing.
func (s *Server) register(p *peer) bool {
	s.mu.Lock()
	defer s.mu.Unlock()
	if s.ctx.Err() != nil || len(s.peers) >= maxPeers {
		return false
	}
	s.running.Add(1)
	s.peers[p] = struct{}{}
	return true
}

func (s *Server) unregister(p *peer) {
	defer s.running.Done()
	s.mu.Lock()
	defer s.mu.Unlock()
	delete(s.peers, p)
	if p.seat != nil {
		p.seat.room.Disconnect(p.seat.playerID)
		s.publish(p.seat.room)
	}
}

func (s *Server) readRequests(ctx context.Context, conn *websocket.Conn, p *peer) {
	var rate requestRate
	for {
		_, data, err := conn.Read(ctx)
		if err != nil {
			return
		}
		request, err := protocol.ParseRequest(data)
		switch {
		case !rate.allow(time.Now()):
			p.send(protocol.NewRefusal(request.ID, errTooManyRequests))
		case err != nil:
			p.send(protocol.NewRefusal(request.ID, err))
		default:
			s.handle(p, request)
		}
	}
}

// writeMessages returns when the phone stops receiving or answering pings.
func (s *Server) writeMessages(ctx context.Context, conn *websocket.Conn, outbox <-chan []byte) {
	heartbeat := time.NewTicker(s.heartbeatInterval)
	defer heartbeat.Stop()
	for {
		var err error
		select {
		case <-ctx.Done():
			return
		case data := <-outbox:
			err = writeWithin(ctx, writeTimeout, func(ctx context.Context) error {
				return conn.Write(ctx, websocket.MessageText, data)
			})
		case <-heartbeat.C:
			err = writeWithin(ctx, s.heartbeatTimeout, conn.Ping)
		}
		if err != nil {
			slog.Debug("write to phone", "error", err)
			return
		}
	}
}

func writeWithin(ctx context.Context, limit time.Duration, write func(context.Context) error) error {
	ctx, cancel := context.WithTimeout(ctx, limit)
	defer cancel()
	return write(ctx)
}

// send queues a message, or drops the phone when it is too far behind.
func (p *peer) send(message any) {
	data, err := json.Marshal(message)
	if err != nil {
		slog.Error("encode message", "error", err)
		p.cancel()
		return
	}
	select {
	case p.outbox <- data:
	default:
		p.cancel()
	}
}

// requestRate limits how fast one phone may send.
type requestRate struct {
	windowStart time.Time
	count       int
}

func (r *requestRate) allow(now time.Time) bool {
	if now.Sub(r.windowStart) >= requestWindow {
		r.windowStart = now
		r.count = 0
	}
	r.count++
	return r.count <= maxRequestsPerWindow
}

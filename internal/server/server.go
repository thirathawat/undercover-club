// Package server delivers the built web app and connects players to their rooms.
package server

import (
	"context"
	"io"
	"log/slog"
	"net/http"
	"sync"
	"time"

	"github.com/thirathawat/undercover-club/internal/game"
)

const (
	maxPeers = 1024
	maxRooms = 500

	roomSweepInterval = time.Minute
	roomRetention     = 6 * time.Hour
)

// Server owns every room and connection of one process. It is safe for
// concurrent use.
type Server struct {
	webDir            string
	heartbeatInterval time.Duration
	heartbeatTimeout  time.Duration

	ctx     context.Context
	cancel  context.CancelFunc
	running sync.WaitGroup

	// mu guards rooms, the games inside them, peers and their seats.
	mu    sync.Mutex
	rooms map[string]*game.Room
	peers map[*peer]struct{}
}

// New returns a server that delivers the web build in webDir. Close stops it.
func New(webDir string) *Server {
	ctx, cancel := context.WithCancel(context.Background())
	s := &Server{
		webDir:            webDir,
		heartbeatInterval: 20 * time.Second,
		heartbeatTimeout:  10 * time.Second,
		ctx:               ctx,
		cancel:            cancel,
		rooms:             map[string]*game.Room{},
		peers:             map[*peer]struct{}{},
	}
	s.running.Go(s.sweepRooms)
	return s
}

// Handler routes every request the game answers.
func (s *Server) Handler() http.Handler {
	mux := http.NewServeMux()
	mux.HandleFunc("GET /healthz", serveHealth)
	mux.HandleFunc("GET /ws", s.serveSocket)
	mux.HandleFunc("GET /", s.serveWeb)
	return mux
}

// Close ends every connection and waits until none is left.
func (s *Server) Close() {
	s.mu.Lock()
	s.cancel()
	s.mu.Unlock()
	s.running.Wait()
}

func (s *Server) sweepRooms() {
	ticker := time.NewTicker(roomSweepInterval)
	defer ticker.Stop()
	for {
		select {
		case <-s.ctx.Done():
			return
		case <-ticker.C:
			s.mu.Lock()
			s.forgetIdleRooms()
			s.mu.Unlock()
		}
	}
}

func (s *Server) forgetIdleRooms() {
	for code, room := range s.rooms {
		if room.Idle() > roomRetention {
			delete(s.rooms, code)
		}
	}
}

func serveHealth(w http.ResponseWriter, _ *http.Request) {
	w.Header().Set("Content-Type", "application/json")
	if _, err := io.WriteString(w, `{"ok":true}`); err != nil {
		slog.Debug("write health response", "error", err)
	}
}

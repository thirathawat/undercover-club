package server

import (
	"context"
	"fmt"
	"net/http"
	"strings"
	"testing"
	"time"

	"github.com/coder/websocket"

	"github.com/thirathawat/undercover-club/internal/game"
)

func TestAFloodOfRequestsIsRefused(t *testing.T) {
	_, url := startServer(t)
	c := dial(t, url)
	for range maxRequestsPerWindow {
		if got := c.send("leave", nil).refusal(); got != "NOT_IN_ROOM" {
			t.Errorf("leave refusal = %q, want NOT_IN_ROOM", got)
		}
	}
	if got := c.send("leave", nil).refusal(); got != "TOO_MANY_REQUESTS" {
		t.Errorf("leave refusal = %q, want TOO_MANY_REQUESTS", got)
	}
}

func TestRequestRateStartsOverWithEachWindow(t *testing.T) {
	var rate requestRate
	start := time.Unix(1000, 0)
	for range maxRequestsPerWindow {
		if !rate.allow(start) {
			t.Fatal("allow() = false inside the limit, want true")
		}
	}
	if rate.allow(start.Add(requestWindow - 1)) {
		t.Error("allow() = true above the limit, want false")
	}
	if !rate.allow(start.Add(requestWindow)) {
		t.Error("allow() = false in the next window, want true")
	}
}

func TestAnOversizedMessageEndsTheConnection(t *testing.T) {
	_, url := startServer(t)
	c := dial(t, url)
	c.write(strings.Repeat("x", maxMessageBytes+1))
	ctx, cancel := context.WithTimeout(t.Context(), testTimeout)
	defer cancel()
	if _, _, err := c.conn.Read(ctx); websocket.CloseStatus(err) != websocket.StatusMessageTooBig {
		t.Errorf("Read() error = %v, want close status %v", err, websocket.StatusMessageTooBig)
	}
}

func TestAnotherSiteCannotConnect(t *testing.T) {
	_, url := startServer(t)
	_, response, err := websocket.Dial(t.Context(), url, &websocket.DialOptions{
		HTTPHeader: http.Header{"Origin": {"https://elsewhere.example"}},
	})
	if err == nil || response == nil || response.StatusCode != http.StatusForbidden {
		t.Errorf("Dial(other origin) = %v, %v, want status %d", response, err, http.StatusForbidden)
	}
}

func TestFullServerRefusesMoreRoomsAndConnections(t *testing.T) {
	app, url := startServer(t)
	c := dial(t, url)
	app.mu.Lock()
	for i := range maxRooms {
		code := fmt.Sprint("room", i)
		app.rooms[code] = game.NewRoom(code, time.Now)
	}
	app.mu.Unlock()
	if got := c.send("create", player("Mint")).refusal(); got != "SERVER_FULL" {
		t.Errorf("create refusal = %q, want SERVER_FULL", got)
	}

	app.mu.Lock()
	for len(app.peers) < maxPeers {
		app.peers[&peer{}] = struct{}{}
	}
	app.mu.Unlock()
	_, response, err := websocket.Dial(t.Context(), url, nil)
	if err == nil || response == nil || response.StatusCode != http.StatusServiceUnavailable {
		t.Errorf("Dial(full server) = %v, %v, want status %d", response, err, http.StatusServiceUnavailable)
	}
}

func TestExpiredRoomsAreForgotten(t *testing.T) {
	app, _ := startServer(t)
	now := time.Unix(0, 0)
	room := game.NewRoom("ABC234", func() time.Time { return now })
	app.mu.Lock()
	defer app.mu.Unlock()
	app.rooms[room.Code()] = room

	now = now.Add(roomRetention)
	app.forgetIdleRooms()
	if len(app.rooms) != 1 {
		t.Error("room forgotten at the retention limit, want it kept until after")
	}
	now = now.Add(time.Nanosecond)
	app.forgetIdleRooms()
	if len(app.rooms) != 0 {
		t.Error("room kept past the retention limit, want it forgotten")
	}
}

func TestAPhoneThatStopsAnsweringIsDisconnected(t *testing.T) {
	app := New(t.TempDir())
	app.heartbeatInterval = 20 * time.Millisecond
	// Long enough for the host, who does not read while the guest joins.
	app.heartbeatTimeout = 2 * time.Second
	url := serve(t, app)
	// A client answers pings only while it reads, so the guest never does.
	host, guest := dial(t, url), dial(t, url)
	host.must("create", player("Host"))
	guest.must("join", inRoom(host.code, player("Guest")))
	host.waitFor("the silent guest to drop", func(room *roomState) bool {
		return len(room.Players) == 2 && !room.Players[1].Connected
	})
}

func TestCloseEndsEveryConnection(t *testing.T) {
	app, url := startServer(t)
	c := seatPlayers(t, url, 1)[0]
	app.Close()
	ctx, cancel := context.WithTimeout(t.Context(), testTimeout)
	defer cancel()
	if _, _, err := c.conn.Read(ctx); err == nil {
		t.Error("Read() after Close() succeeded, want the connection ended")
	}
	if _, _, err := websocket.Dial(t.Context(), url, nil); err == nil {
		t.Error("Dial() after Close() succeeded, want it refused")
	}
}

func TestAPhoneTooFarBehindIsDroppedWithoutWaiting(t *testing.T) {
	ctx, cancel := context.WithCancel(t.Context())
	defer cancel()
	p := &peer{outbox: make(chan []byte, 1), cancel: cancel}
	p.send("fits")
	if ctx.Err() != nil {
		t.Fatal("phone dropped with room left in its outbox")
	}
	go p.send("one too many")
	select {
	case <-ctx.Done():
	case <-time.After(testTimeout):
		t.Error("send() to a full outbox is waiting, want the phone dropped")
	}
}

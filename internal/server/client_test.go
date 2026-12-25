package server

import (
	"context"
	"encoding/json"
	"fmt"
	"net/http/httptest"
	"testing"
	"time"

	"github.com/coder/websocket"
	"github.com/coder/websocket/wsjson"
)

const testTimeout = 5 * time.Second

// message is any message the server sends, decoded loosely for assertions.
type message struct {
	Type    string
	ID      string
	OK      bool
	Session *struct{ Code, PlayerID, Token string }
	Error   *struct{ Code string }
	Reason  string
	Room    *roomState
}

type roomState struct {
	HostID  string
	StageID string
	Players []struct {
		ID        string
		Name      string
		Connected bool
	}
	Self struct {
		ID     string
		Secret struct{ Kind, Word string }
	}
	Stage struct {
		Phase     string
		SpeakerID string
		Winner    string
	}
}

// client is one phone connected to a real server.
type client struct {
	t        *testing.T
	conn     *websocket.Conn
	requests int
	room     *roomState
	code     string
	token    string
}

func startServer(t *testing.T) (*Server, string) {
	t.Helper()
	app := New(t.TempDir())
	return app, serve(t, app)
}

func serve(t *testing.T, app *Server) string {
	t.Helper()
	web := httptest.NewServer(app.Handler())
	t.Cleanup(func() {
		app.Close()
		web.Close()
	})
	return web.URL + "/ws"
}

func dial(t *testing.T, url string) *client {
	t.Helper()
	ctx, cancel := context.WithTimeout(t.Context(), testTimeout)
	defer cancel()
	conn, _, err := websocket.Dial(ctx, url, nil)
	if err != nil {
		t.Fatal(err)
	}
	conn.SetReadLimit(1 << 20)
	t.Cleanup(func() {
		if err := conn.CloseNow(); err != nil {
			t.Logf("close test client: %v", err)
		}
	})
	return &client{t: t, conn: conn}
}

func (c *client) write(text string) {
	c.t.Helper()
	ctx, cancel := context.WithTimeout(c.t.Context(), testTimeout)
	defer cancel()
	if err := c.conn.Write(ctx, websocket.MessageText, []byte(text)); err != nil {
		c.t.Fatal(err)
	}
}

func (c *client) read() message {
	c.t.Helper()
	ctx, cancel := context.WithTimeout(c.t.Context(), testTimeout)
	defer cancel()
	var received message
	if err := wsjson.Read(ctx, c.conn, &received); err != nil {
		c.t.Fatalf("read message: %v", err)
	}
	if received.Room != nil {
		c.room = received.Room
	}
	return received
}

// refusal is the code of the error in a reply, or empty when it was accepted.
func (m message) refusal() string {
	if m.OK || m.Error == nil {
		return ""
	}
	return m.Error.Code
}

// send makes a request and returns its reply, keeping the newest room state.
func (c *client) send(kind string, fields map[string]any) message {
	c.t.Helper()
	received := c.exchange(kind, fields)
	return received[len(received)-1]
}

// exchange makes a request and returns every message up to and including its
// reply.
func (c *client) exchange(kind string, fields map[string]any) []message {
	c.t.Helper()
	c.requests++
	id := fmt.Sprint(c.requests)
	request := map[string]any{"id": id, "type": kind}
	for name, value := range fields {
		request[name] = value
	}
	data, err := json.Marshal(request)
	if err != nil {
		c.t.Fatal(err)
	}
	c.write(string(data))
	var received []message
	for {
		received = append(received, c.read())
		if last := received[len(received)-1]; last.Type == "reply" && last.ID == id {
			return received
		}
	}
}

// must sends a request that the test needs to succeed.
func (c *client) must(kind string, fields map[string]any) message {
	c.t.Helper()
	reply := c.send(kind, fields)
	if !reply.OK {
		c.t.Fatalf("%s refused: %+v", kind, reply.Error)
	}
	if reply.Session != nil {
		c.code, c.token = reply.Session.Code, reply.Session.Token
	}
	return reply
}

// play sends a command for the stage the client is looking at.
func (c *client) play(kind string, fields map[string]any) message {
	c.t.Helper()
	request := map[string]any{"stageId": c.room.StageID}
	for name, value := range fields {
		request[name] = value
	}
	return c.must(kind, request)
}

// waitFor reads messages until the room satisfies the condition.
func (c *client) waitFor(what string, ready func(*roomState) bool) {
	c.t.Helper()
	for c.room == nil || !ready(c.room) {
		if received := c.read(); received.Type != "state" {
			c.t.Fatalf("waiting for %s: got %+v", what, received)
		}
	}
}

func (c *client) waitForPhase(phase string) {
	c.t.Helper()
	c.waitFor(phase, func(room *roomState) bool { return room.Stage.Phase == phase })
}

func player(name string) map[string]any {
	return map[string]any{"name": name, "avatar": 0, "pin": "012345"}
}

func inRoom(code string, fields map[string]any) map[string]any {
	fields["code"] = code
	return fields
}

// seatPlayers connects count players to one new room; the first is the host.
func seatPlayers(t *testing.T, url string, count int) []*client {
	t.Helper()
	clients := []*client{dial(t, url)}
	clients[0].must("create", player("Player 0"))
	for i := 1; i < count; i++ {
		guest := dial(t, url)
		guest.must("join", inRoom(clients[0].code, player(fmt.Sprintf("Player %d", i))))
		clients = append(clients, guest)
	}
	for _, c := range clients {
		c.waitFor("everyone", func(room *roomState) bool { return len(room.Players) == count })
	}
	return clients
}

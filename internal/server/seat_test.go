package server

import (
	"strings"
	"testing"
)

func TestEntryRefusals(t *testing.T) {
	_, url := startServer(t)
	host := seatPlayers(t, url, 1)[0]
	visitor := dial(t, url)

	for _, tc := range []struct {
		name   string
		by     *client
		kind   string
		fields map[string]any
		want   string
	}{
		{name: "unknown room", by: visitor, kind: "join", fields: inRoom("ZZZZZZ", player("Mint")), want: "ROOM_NOT_FOUND"},
		{name: "taken name", by: visitor, kind: "join", fields: inRoom(host.code, player("Player 0")), want: "NAME_TAKEN"},
		{name: "leave without a seat", by: visitor, kind: "leave", want: "NOT_IN_ROOM"},
		{name: "command without a seat", by: visitor, kind: "startGame", fields: map[string]any{"stageId": "s"}, want: "NOT_IN_ROOM"},
		{name: "unknown request", by: visitor, kind: "cheat", want: "REQUEST_INVALID"},
		{name: "second room", by: host, kind: "create", fields: player("Again"), want: "ALREADY_IN_ROOM"},
		{name: "start alone", by: host, kind: "startGame", fields: map[string]any{"stageId": host.room.StageID}, want: "NOT_ENOUGH_PLAYERS"},
	} {
		if got := tc.by.send(tc.kind, tc.fields).refusal(); got != tc.want {
			t.Errorf("%s: refusal = %q, want %q", tc.name, got, tc.want)
		}
	}

	visitor.must("join", inRoom(" "+strings.ToLower(host.code)+" ", player("Mint")))
}

func TestARefusedCreateLeavesNoRoomBehind(t *testing.T) {
	app, url := startServer(t)
	visitor := dial(t, url)
	if got := visitor.send("create", player(" ")).refusal(); got != "TEXT_LENGTH" {
		t.Errorf("create refusal = %q, want TEXT_LENGTH", got)
	}
	app.mu.Lock()
	defer app.mu.Unlock()
	if len(app.rooms) != 0 {
		t.Errorf("rooms = %d, want 0", len(app.rooms))
	}
}

func TestADisconnectedPlayerResumesTheirSeat(t *testing.T) {
	_, url := startServer(t)
	clients := seatPlayers(t, url, 2)
	host, guest := clients[0], clients[1]
	if err := guest.conn.CloseNow(); err != nil {
		t.Fatal(err)
	}
	host.waitFor("the guest to drop", func(room *roomState) bool { return !room.Players[1].Connected })

	returned := dial(t, url)
	reply := returned.must("resume", map[string]any{"code": guest.code, "token": guest.token})
	if reply.Session.PlayerID != guest.room.Self.ID {
		t.Errorf("resumed player = %s, want %s", reply.Session.PlayerID, guest.room.Self.ID)
	}
	host.waitFor("the guest to return", func(room *roomState) bool { return room.Players[1].Connected })
}

func TestRecoveringASeatReplacesTheOldConnection(t *testing.T) {
	_, url := startServer(t)
	clients := seatPlayers(t, url, 2)
	host, old := clients[0], clients[1]
	current := dial(t, url)
	current.must("recover", map[string]any{"code": old.code, "name": "Player 1", "pin": "012345"})

	if got := old.read(); got.Type != "removed" || got.Reason != "replaced" {
		t.Errorf("old connection got %+v, want it replaced", got)
	}
	if got := old.send("resume", map[string]any{"code": old.code, "token": old.token}).refusal(); got != "SESSION_EXPIRED" {
		t.Errorf("resume refusal = %q, want SESSION_EXPIRED", got)
	}
	if err := old.conn.CloseNow(); err != nil {
		t.Fatal(err)
	}
	host.must("leave", nil)
	current.waitFor("the host role", func(room *roomState) bool { return room.HostID == room.Self.ID })
	if len(current.room.Players) != 1 || !current.room.Players[0].Connected {
		t.Errorf("players = %+v, want the recovered seat still connected", current.room.Players)
	}
}

func TestARemovedPlayerIsToldAndCanJoinAgain(t *testing.T) {
	_, url := startServer(t)
	clients := seatPlayers(t, url, 2)
	host, guest := clients[0], clients[1]
	host.play("removePlayer", map[string]any{"targetId": guest.room.Self.ID})
	if got := guest.read(); got.Type != "removed" || got.Reason != "byHost" {
		t.Errorf("removed player got %+v, want removal by the host", got)
	}
	guest.must("join", inRoom(host.code, player("Player 1")))
}

func TestTheLastPlayerLeavingClosesTheRoom(t *testing.T) {
	_, url := startServer(t)
	clients := seatPlayers(t, url, 2)
	host, guest := clients[0], clients[1]
	guest.must("leave", nil)
	host.must("leave", nil)
	if got := host.send("join", inRoom(host.code, player("Mint"))).refusal(); got != "ROOM_NOT_FOUND" {
		t.Errorf("join refusal = %q, want ROOM_NOT_FOUND", got)
	}
	host.must("create", player("Mint"))
}

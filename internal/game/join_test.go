package game

import (
	"errors"
	"strings"
	"testing"
)

func TestJoinValidatesTheNewPlayer(t *testing.T) {
	for _, tc := range []struct {
		name   string
		player NewPlayer
		want   error
	}{
		{name: "surrounding spaces", player: NewPlayer{Name: "  มิ้นท์  ", PIN: testPIN}},
		{name: "longest name", player: NewPlayer{Name: strings.Repeat("ก", 20), PIN: testPIN}},
		{name: "last avatar", player: NewPlayer{Name: "Mint", Avatar: 11, PIN: testPIN}},
		{name: "blank name", player: NewPlayer{Name: "  ", PIN: testPIN}, want: Error{Code: CodeTextLength, Limit: 20}},
		{name: "long name", player: NewPlayer{Name: strings.Repeat("ก", 21), PIN: testPIN}, want: Error{Code: CodeTextLength, Limit: 20}},
		{name: "control character", player: NewPlayer{Name: "Mi\x00nt", PIN: testPIN}, want: ErrTextUnsupported},
		{name: "broken text", player: NewPlayer{Name: "Mint\xff", PIN: testPIN}, want: ErrTextUnsupported},
		{name: "avatar below range", player: NewPlayer{Name: "Mint", Avatar: -1, PIN: testPIN}, want: ErrAvatarUnknown},
		{name: "avatar above range", player: NewPlayer{Name: "Mint", Avatar: 12, PIN: testPIN}, want: ErrAvatarUnknown},
		{name: "short PIN", player: NewPlayer{Name: "Mint", PIN: "12345"}, want: ErrPINFormat},
		{name: "long PIN", player: NewPlayer{Name: "Mint", PIN: "1234567"}, want: ErrPINFormat},
		{name: "PIN with a letter", player: NewPlayer{Name: "Mint", PIN: "12345a"}, want: ErrPINFormat},
		{name: "PIN in Thai digits", player: NewPlayer{Name: "Mint", PIN: "๑๒"}, want: ErrPINFormat},
	} {
		t.Run(tc.name, func(t *testing.T) {
			tb := newTable(t, 0)
			if _, err := tb.room.Join(tc.player); !errors.Is(err, tc.want) {
				t.Errorf("Join() error = %v, want %v", err, tc.want)
			}
		})
	}
}

func TestJoinSeatsThePlayer(t *testing.T) {
	tb := newTable(t, 0)
	session, err := tb.room.Join(NewPlayer{Name: " Mint ", Avatar: 3, PIN: testPIN})
	if err != nil {
		t.Fatal(err)
	}
	view, err := tb.room.View(session.PlayerID)
	if err != nil {
		t.Fatal(err)
	}
	want := PlayerView{ID: session.PlayerID, Name: "Mint", Avatar: 3, Connected: true, Alive: true}
	if len(view.Players) != 1 || view.Players[0] != want {
		t.Errorf("View().Players = %+v, want [%+v]", view.Players, want)
	}
	if view.HostID != session.PlayerID {
		t.Errorf("View().HostID = %q, want the first player %q", view.HostID, session.PlayerID)
	}
	if view.Stage.Phase() != PhaseLobby || view.Self.Secret.Kind != SecretNone {
		t.Errorf("first view = phase %q secret %q, want the lobby without a secret", view.Stage.Phase(), view.Self.Secret.Kind)
	}
}

func TestJoinRejectsATakenName(t *testing.T) {
	tb := newTable(t, 1)
	if _, err := tb.room.Join(NewPlayer{Name: " PLAYER 0 ", PIN: testPIN}); !errors.Is(err, ErrNameTaken) {
		t.Errorf("Join(taken name) error = %v, want %v", err, ErrNameTaken)
	}
}

func TestJoinIsOnlyOpenInTheLobby(t *testing.T) {
	tb := newGame(t, RoleCivilian, RoleCivilian, RoleUndercover)
	if _, err := tb.room.Join(NewPlayer{Name: "Late", PIN: testPIN}); !errors.Is(err, ErrGameStarted) {
		t.Errorf("Join() during a game error = %v, want %v", err, ErrGameStarted)
	}
}

func TestJoiningWhileTheHostIsAwayTakesOverTheRoom(t *testing.T) {
	tb := newTable(t, 1)
	token := tb.room.players[0].credential.token
	tb.room.Disconnect(tb.ids[0])
	joined, err := tb.room.Join(NewPlayer{Name: "Mint", PIN: testPIN})
	if err != nil {
		t.Fatal(err)
	}
	if _, err := tb.room.Resume(token); err != nil {
		t.Fatal(err)
	}
	if host := tb.view(0).HostID; host != joined.PlayerID {
		t.Errorf("HostID after the first host returned = %q, want the newcomer %q", host, joined.PlayerID)
	}
}

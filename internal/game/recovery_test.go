package game

import (
	"errors"
	"testing"
	"time"
)

func TestResumeReturnsToTheSameSeat(t *testing.T) {
	tb := newTable(t, 0)
	joined, err := tb.room.Join(NewPlayer{Name: "Mint", PIN: testPIN})
	if err != nil {
		t.Fatal(err)
	}
	tb.room.Disconnect(joined.PlayerID)

	resumed, err := tb.room.Resume(joined.Token)
	if err != nil {
		t.Fatal(err)
	}
	if resumed != joined {
		t.Errorf("Resume() = %+v, want the original session %+v", resumed, joined)
	}
	for _, token := range []string{"", "unknown"} {
		if _, err := tb.room.Resume(token); !errors.Is(err, ErrSessionExpired) {
			t.Errorf("Resume(%q) error = %v, want %v", token, err, ErrSessionExpired)
		}
	}
}

func TestRecoverMovesTheSeatToANewToken(t *testing.T) {
	tb := newTable(t, 0)
	joined, err := tb.room.Join(NewPlayer{Name: "Mint", PIN: testPIN})
	if err != nil {
		t.Fatal(err)
	}

	recovered, err := tb.room.Recover(" mINT ", testPIN)
	if err != nil {
		t.Fatal(err)
	}
	if recovered.PlayerID != joined.PlayerID || recovered.Token == joined.Token {
		t.Errorf("Recover() = %+v, want the same player as %+v with a new token", recovered, joined)
	}
	if _, err := tb.room.Resume(joined.Token); !errors.Is(err, ErrSessionExpired) {
		t.Errorf("Resume(old token) error = %v, want %v", err, ErrSessionExpired)
	}
}

func TestRecoverKeepsTheSeatState(t *testing.T) {
	tb := newVote(t, RoleCivilian, RoleCivilian, RoleCivilian, RoleUndercover)
	tb.votes([2]int{1, 0})
	word := tb.view(1).Self.Secret.Word
	tb.room.Disconnect(tb.ids[1])

	if _, err := tb.room.Recover("Player 1", testPIN); err != nil {
		t.Fatal(err)
	}
	view := tb.view(1)
	if view.Self.Secret.Word != word {
		t.Errorf("recovered word = %q, want %q", view.Self.Secret.Word, word)
	}
	if stage, ok := view.Stage.(VoteView); !ok || !stage.SelfVoted {
		t.Errorf("recovered stage = %+v, want the vote that was already cast", view.Stage)
	}
}

func TestRecoverDoesNotSayWhichCredentialIsWrong(t *testing.T) {
	tb := newTable(t, 3)
	tb.leave(2)
	for _, tc := range []struct{ reason, name, pin string }{
		{reason: "unknown name", name: "Nobody", pin: testPIN},
		{reason: "blank name", name: "", pin: testPIN},
		{reason: "wrong PIN", name: "Player 0", pin: "999999"},
		{reason: "malformed PIN", name: "Player 0", pin: "12"},
		{reason: "player who left", name: "Player 2", pin: testPIN},
	} {
		t.Run(tc.reason, func(t *testing.T) {
			if _, err := tb.room.Recover(tc.name, tc.pin); !errors.Is(err, ErrRecoveryRejected) {
				t.Errorf("Recover(%q, %q) error = %v, want %v", tc.name, tc.pin, err, ErrRecoveryRejected)
			}
		})
	}
}

func TestRecoverRejectsAPlayerWhoLeftDuringTheGame(t *testing.T) {
	tb := newGame(t, RoleCivilian, RoleCivilian, RoleCivilian, RoleCivilian, RoleUndercover)
	tb.leave(1)
	if _, err := tb.room.Recover("Player 1", testPIN); !errors.Is(err, ErrRecoveryRejected) {
		t.Errorf("Recover(left player) error = %v, want %v", err, ErrRecoveryRejected)
	}
}

func TestResumeRejectsAPlayerWhoLeftDuringTheGame(t *testing.T) {
	tb := newGame(t, RoleCivilian, RoleCivilian, RoleCivilian, RoleCivilian, RoleUndercover)
	token := tb.room.players[1].credential.token
	tb.leave(1)
	if _, err := tb.room.Resume(token); !errors.Is(err, ErrSessionExpired) {
		t.Errorf("Resume(left player) error = %v, want %v", err, ErrSessionExpired)
	}
}

func TestAVotedOutPlayerReturnsAsASpectator(t *testing.T) {
	tb := newVote(t, RoleCivilian, RoleCivilian, RoleCivilian, RoleCivilian, RoleUndercover)
	tb.votes([2]int{0, 1}, [2]int{1, 0}, [2]int{2, 1}, [2]int{3, 1}, [2]int{4, 1})
	tb.room.Disconnect(tb.ids[1])

	if _, err := tb.room.Recover("Player 1", testPIN); err != nil {
		t.Fatal(err)
	}
	if player := tb.view(0).Players[1]; player.Alive || !player.Connected {
		t.Errorf("recovered player = %+v, want them connected and still out", player)
	}
}

func TestRecoverPausesAfterFiveWrongPINs(t *testing.T) {
	tb := newTable(t, 2)
	token := tb.room.players[0].credential.token
	firstFailure := tb.clock
	for range 5 {
		if _, err := tb.room.Recover("Player 0", "999999"); !errors.Is(err, ErrRecoveryRejected) {
			t.Fatalf("Recover(wrong PIN) error = %v, want %v", err, ErrRecoveryRejected)
		}
		tb.clock = tb.clock.Add(10 * time.Second)
	}
	tb.clock = firstFailure.Add(time.Minute - time.Nanosecond)
	if _, err := tb.room.Recover("Player 0", testPIN); !errors.Is(err, ErrRecoveryPaused) {
		t.Errorf("Recover() inside the window error = %v, want %v", err, ErrRecoveryPaused)
	}
	if _, err := tb.room.Recover("Player 1", testPIN); err != nil {
		t.Errorf("Recover(another player) error = %v, want nil", err)
	}
	if _, err := tb.room.Resume(token); err != nil {
		t.Errorf("Resume() during the pause error = %v, want nil", err)
	}
	tb.clock = tb.clock.Add(time.Nanosecond)
	if _, err := tb.room.Recover("Player 0", testPIN); err != nil {
		t.Errorf("Recover() after the window error = %v, want nil", err)
	}
}

func TestSuccessfulRecoveryClearsEarlierFailures(t *testing.T) {
	tb := newTable(t, 1)
	for _, pin := range []string{"999999", "999999", "999999", "999999", testPIN, "999999"} {
		if _, err := tb.room.Recover("Player 0", pin); errors.Is(err, ErrRecoveryPaused) {
			t.Fatalf("Recover(%q) error = %v before five failures in a row", pin, err)
		}
	}
	if _, err := tb.room.Recover("Player 0", testPIN); err != nil {
		t.Errorf("Recover() error = %v, want nil", err)
	}
}

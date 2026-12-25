package game

import (
	"errors"
	"testing"
)

func finishOf(t *testing.T, view View) FinishedView {
	t.Helper()
	stage, ok := view.Stage.(FinishedView)
	if !ok {
		t.Fatalf("stage = %+v, want a finished game", view.Stage)
	}
	return stage
}

func TestCiviliansWinWhenTheLastInfiltratorIsVotedOut(t *testing.T) {
	tb := newVote(t, RoleCivilian, RoleCivilian, RoleUndercover)
	tb.votes([2]int{0, 2}, [2]int{1, 2}, [2]int{2, 0})
	view := tb.view(0)
	stage := finishOf(t, view)
	if stage.Winner != TeamCivilian {
		t.Errorf("Winner = %q, want %q", stage.Winner, TeamCivilian)
	}
	if stage.Words != tb.room.words || stage.Words.Civilian == "" {
		t.Errorf("Words = %+v, want both words revealed", stage.Words)
	}
	if stage.LastVote == nil || stage.LastVote.Eliminated.PlayerID != tb.ids[2] {
		t.Errorf("LastVote = %+v, want the vote against Player 2", stage.LastVote)
	}
	if view.Players[0].Role != RoleCivilian {
		t.Errorf("Players[0].Role = %q, want every role revealed", view.Players[0].Role)
	}
}

func TestInfiltratorsWinWhenCiviliansNoLongerOutnumberThem(t *testing.T) {
	for _, tc := range []struct {
		name  string
		roles []Role
		out   []int
		want  Team
	}{
		{name: "Undercover alone", roles: []Role{RoleCivilian, RoleCivilian, RoleUndercover}, out: []int{1}, want: TeamUndercover},
		{name: "White Guy alone", roles: []Role{RoleCivilian, RoleCivilian, RoleCivilian, RoleUndercover, RoleWhiteGuy}, out: []int{3, 2, 1}, want: TeamWhiteGuy},
		{name: "together", roles: []Role{RoleCivilian, RoleCivilian, RoleCivilian, RoleUndercover, RoleWhiteGuy}, out: []int{1}, want: TeamInfiltrators},
	} {
		t.Run(tc.name, func(t *testing.T) {
			tb := newGame(t, tc.roles...)
			for _, index := range tc.out {
				tb.leave(index)
			}
			stage := finishOf(t, tb.view(0))
			if stage.Winner != tc.want {
				t.Errorf("Winner = %q, want %q", stage.Winner, tc.want)
			}
			if stage.LastVote != nil {
				t.Errorf("LastVote = %+v, want none for a game decided by leaving", stage.LastVote)
			}
		})
	}
}

func TestPlayAgainKeepsTheRoomAndItsNotebook(t *testing.T) {
	tb := newVote(t, RoleCivilian, RoleCivilian, RoleUndercover)
	settings := tb.view(0).Settings
	tb.votes([2]int{0, 2}, [2]int{1, 2}, [2]int{2, 0})
	tb.room.Disconnect(tb.ids[1])
	if err := tb.act(tb.ids[2], PlayAgain{}); !errors.Is(err, ErrHostOnly) {
		t.Errorf("PlayAgain by a guest error = %v, want %v", err, ErrHostOnly)
	}
	tb.must(tb.ids[0], PlayAgain{})

	view := tb.view(2)
	if view.Stage.Phase() != PhaseLobby || view.Settings != settings || len(view.History) != 3 {
		t.Errorf("rematch = phase %q settings %+v and %d clues, want the lobby with settings and clues kept", view.Stage.Phase(), view.Settings, len(view.History))
	}
	if view.Self.Secret.Kind != SecretNone {
		t.Errorf("Secret after the rematch = %+v, want none", view.Self.Secret)
	}
	for _, p := range view.Players {
		if !p.Alive || p.Role != RoleHidden || p.Ready {
			t.Errorf("player after the rematch = %+v, want a fresh seat", p)
		}
	}
	if _, err := tb.room.Recover("Player 1", testPIN); err != nil {
		t.Errorf("Recover() after the rematch error = %v, want nil", err)
	}
	tb.must(tb.ids[0], StartGame{})
	if view := tb.view(0); view.Game != 2 || view.Round != 0 {
		t.Errorf("second game = game %d round %d, want game 2 before its first round", view.Game, view.Round)
	}
}

func TestPlayAgainForgetsPlayersWhoLeft(t *testing.T) {
	tb := newGame(t, RoleCivilian, RoleCivilian, RoleUndercover)
	tb.leave(2)
	tb.must(tb.ids[0], PlayAgain{})
	if view := tb.view(0); len(view.Players) != 2 {
		t.Errorf("Players = %+v, want only the two who stayed", view.Players)
	}
}

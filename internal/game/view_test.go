package game

import "testing"

func TestEachPlayerSeesOnlyTheirOwnSecret(t *testing.T) {
	tb := newGame(t, RoleCivilian, RoleCivilian, RoleCivilian, RoleUndercover, RoleWhiteGuy)
	words := tb.room.words
	for index, want := range []Secret{
		{Kind: SecretWord, Word: words.Civilian},
		{Kind: SecretWord, Word: words.Civilian},
		{Kind: SecretWord, Word: words.Civilian},
		{Kind: SecretWord, Word: words.Undercover},
		{Kind: SecretWhiteGuy},
	} {
		view := tb.view(index)
		if view.Self.Secret != want {
			t.Errorf("Player %d secret = %+v, want %+v", index, view.Self.Secret, want)
		}
		for _, player := range view.Players {
			if player.Role != RoleHidden {
				t.Errorf("Player %d sees role %q of %s, want it hidden", index, player.Role, player.Name)
			}
		}
	}
}

func TestAnEliminatedRoleIsPublicWhileOthersStayHidden(t *testing.T) {
	tb := newVote(t, RoleCivilian, RoleCivilian, RoleCivilian, RoleUndercover)
	tb.votes([2]int{0, 1}, [2]int{1, 0}, [2]int{2, 1}, [2]int{3, 1})
	players := tb.view(0).Players
	if players[1].Role != RoleCivilian || players[3].Role != RoleHidden {
		t.Errorf("Players = %+v, want only the eliminated role public", players)
	}
}

func TestAViewDoesNotChangeWithLaterMoves(t *testing.T) {
	tb := newVote(t, RoleCivilian, RoleCivilian, RoleCivilian, RoleCivilian, RoleUndercover)
	before := tb.view(0)
	tb.leave(3)
	tb.votes([2]int{0, 1})
	stage := before.Stage.(VoteView)
	if len(stage.Candidates) != 5 || stage.Candidates[3] != tb.ids[3] || stage.Cast != 0 || !before.Players[3].Alive {
		t.Errorf("earlier view = %+v, want it unchanged", before)
	}
}

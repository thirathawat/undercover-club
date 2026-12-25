package game

import (
	"errors"
	"slices"
	"testing"
	"time"
)

func TestTheHostRoleFollowsConnectedPlayers(t *testing.T) {
	tb := newTable(t, 3)
	tb.room.Disconnect(tb.ids[0])
	if got := tb.view(1).HostID; got != tb.ids[1] {
		t.Errorf("HostID after the host disconnected = %s, want %s", got, tb.ids[1])
	}
	tb.room.Disconnect(tb.ids[2])
	tb.room.Disconnect(tb.ids[1])
	if _, err := tb.room.Recover("Player 2", testPIN); err != nil {
		t.Fatal(err)
	}
	if got := tb.view(2).HostID; got != tb.ids[2] {
		t.Errorf("HostID after only Player 2 returned = %s, want %s", got, tb.ids[2])
	}
}

func TestTheHostRolePassesOnWhenTheHostLeaves(t *testing.T) {
	tb := newTable(t, 3)
	tb.room.Disconnect(tb.ids[1])
	tb.leave(0)
	if got := tb.view(2).HostID; got != tb.ids[2] {
		t.Errorf("HostID = %s, want the connected player %s", got, tb.ids[2])
	}
	tb.leave(2)
	if got := tb.view(1).HostID; got != tb.ids[1] {
		t.Errorf("HostID = %s, want the remaining seat %s", got, tb.ids[1])
	}
}

func TestHostRemovesPlayers(t *testing.T) {
	tb := newTable(t, 3)
	for _, tc := range []struct {
		name       string
		by, target PlayerID
		want       error
	}{
		{name: "by a guest", by: tb.ids[1], target: tb.ids[2], want: ErrHostOnly},
		{name: "a stranger", by: tb.ids[0], target: "stranger", want: ErrPlayerUnknown},
		{name: "themselves", by: tb.ids[0], target: tb.ids[0], want: ErrSelfRemoval},
		{name: "a guest in the lobby", by: tb.ids[0], target: tb.ids[2]},
	} {
		if err := tb.act(tc.by, RemovePlayer{Target: tc.target}); !errors.Is(err, tc.want) {
			t.Errorf("RemovePlayer(%s) error = %v, want %v", tc.name, err, tc.want)
		}
	}
	if _, err := tb.room.View(tb.ids[2]); !errors.Is(err, ErrNotInRoom) {
		t.Errorf("View(removed player) error = %v, want %v", err, ErrNotInRoom)
	}
}

func TestHostRemovesOnlyDisconnectedPlayersDuringAGame(t *testing.T) {
	tb := newGame(t, RoleCivilian, RoleCivilian, RoleCivilian, RoleCivilian, RoleUndercover)
	if err := tb.act(tb.ids[0], RemovePlayer{Target: tb.ids[1]}); !errors.Is(err, ErrPlayerConnected) {
		t.Errorf("RemovePlayer(connected) error = %v, want %v", err, ErrPlayerConnected)
	}
	tb.room.Disconnect(tb.ids[1])
	tb.must(tb.ids[0], RemovePlayer{Target: tb.ids[1]})
	if player := tb.view(0).Players[1]; player.Alive || player.Role != RoleCivilian {
		t.Errorf("removed player = %+v, want them out with their role public", player)
	}
	if err := tb.act(tb.ids[0], RemovePlayer{Target: tb.ids[1]}); !errors.Is(err, ErrPlayerUnknown) {
		t.Errorf("RemovePlayer(already gone) error = %v, want %v", err, ErrPlayerUnknown)
	}
}

func TestADepartureCanCompleteTheReveal(t *testing.T) {
	tb := newGame(t, RoleCivilian, RoleCivilian, RoleCivilian, RoleUndercover)
	for _, index := range []int{0, 2, 3} {
		tb.must(tb.ids[index], ConfirmSecret{})
	}
	tb.leave(1)
	if tb.phase() != PhaseClue {
		t.Errorf("phase = %q, want %q once everyone left is ready", tb.phase(), PhaseClue)
	}
}

func TestADepartureLeavesTheSpeakingOrder(t *testing.T) {
	newOrderedRound := func(t *testing.T) (*table, []PlayerID) {
		tb := newClueRound(t, RoleUndercover, RoleCivilian, RoleCivilian, RoleCivilian, RoleCivilian)
		order := []PlayerID{tb.ids[1], tb.ids[2], tb.ids[0], tb.ids[3], tb.ids[4]}
		tb.room.stage = &clueStage{queue: slices.Clone(order)}
		return tb, order
	}
	t.Run("a later speaker", func(t *testing.T) {
		tb, order := newOrderedRound(t)
		stageID := tb.room.stageID
		tb.leave(2)
		if tb.speaker() != order[0] || tb.room.stageID != stageID {
			t.Error("the current turn changed, want it untouched")
		}
		tb.must(order[0], GiveClue{Text: "clue"})
		if tb.speaker() != order[2] {
			t.Errorf("next speaker = %s, want %s", tb.speaker(), order[2])
		}
	})
	t.Run("the current speaker", func(t *testing.T) {
		tb, order := newOrderedRound(t)
		stageID := tb.room.stageID
		tb.leave(1)
		if tb.speaker() != order[1] || tb.room.stageID == stageID {
			t.Error("the turn did not move to a new stage of the next speaker")
		}
	})
	t.Run("the last speaker", func(t *testing.T) {
		tb, order := newOrderedRound(t)
		for _, id := range order[:4] {
			tb.must(id, GiveClue{Text: "clue"})
		}
		tb.leave(4)
		if tb.phase() != PhaseVote {
			t.Errorf("phase = %q, want %q", tb.phase(), PhaseVote)
		}
	})
}

func TestADepartureClearsOnlyTheBallotsItTouches(t *testing.T) {
	tb := newVote(t, RoleCivilian, RoleCivilian, RoleCivilian, RoleCivilian, RoleUndercover)
	tb.votes([2]int{0, 1}, [2]int{1, 0}, [2]int{2, 0})
	stageID := tb.room.stageID
	tb.leave(1)
	stage, ok := tb.view(0).Stage.(VoteView)
	if !ok || stage.SelfVoted || stage.Cast != 1 || slices.Contains(stage.Candidates, tb.ids[1]) {
		t.Errorf("vote = %+v, want Player 0 to vote again and only Player 2's ballot kept", tb.view(0).Stage)
	}
	if tb.room.stageID == stageID {
		t.Error("stage ID unchanged, want late ballots for the old candidates rejected")
	}
}

func TestASpectatorLeavingKeepsTheVoteOpen(t *testing.T) {
	tb := newVote(t, RoleCivilian, RoleCivilian, RoleCivilian, RoleCivilian, RoleUndercover)
	tb.votes([2]int{0, 1}, [2]int{1, 0}, [2]int{2, 1}, [2]int{3, 1}, [2]int{4, 1})
	tb.must(tb.ids[0], Continue{})
	tb.giveAllClues()
	stageID := tb.room.stageID
	tb.leave(1)
	if err := tb.room.Do(tb.ids[0], stageID, CastVote{Target: tb.ids[2]}); err != nil {
		t.Errorf("CastVote() sent before the spectator left error = %v, want nil", err)
	}
}

func TestADepartureAfterAResultKeepsThatVoteInTheEnding(t *testing.T) {
	tb := newVote(t, RoleCivilian, RoleCivilian, RoleCivilian, RoleCivilian, RoleUndercover)
	tb.votes([2]int{0, 1}, [2]int{1, 0}, [2]int{2, 1}, [2]int{3, 1}, [2]int{4, 1})
	tb.leave(4)
	stage := finishOf(t, tb.view(0))
	if stage.Winner != TeamCivilian || stage.LastVote == nil || stage.LastVote.Eliminated.PlayerID != tb.ids[1] {
		t.Errorf("stage = %+v, want civilians to win with the vote against Player 1 shown", stage)
	}
}

func TestADepartureCanCompleteTheVote(t *testing.T) {
	tb := newVote(t, RoleCivilian, RoleCivilian, RoleCivilian, RoleCivilian, RoleUndercover)
	tb.votes([2]int{0, 1}, [2]int{1, 0}, [2]int{2, 0}, [2]int{4, 0})
	tb.leave(3)
	if result := resultOf(t, tb.view(0)); result.Eliminated == nil || result.Eliminated.PlayerID != tb.ids[0] {
		t.Errorf("result = %+v, want Player 0 eliminated", result)
	}
}

func TestARunoffEndsWhenOneFinalistLeaves(t *testing.T) {
	tb := newVote(t, RoleCivilian, RoleCivilian, RoleCivilian, RoleCivilian, RoleCivilian, RoleUndercover)
	tie := [][2]int{{0, 1}, {1, 0}, {2, 1}, {3, 0}, {4, 1}, {5, 0}}
	tb.votes(tie...)
	tb.must(tb.ids[0], Continue{})
	tb.leave(1)
	if view := tb.view(0); view.Stage.Phase() != PhaseClue || view.Round != 2 {
		t.Errorf("after a finalist left = phase %q round %d, want the clues of round 2", view.Stage.Phase(), view.Round)
	}
}

func TestATiedPlayerLeavingBeforeTheRunoffStartsANewRound(t *testing.T) {
	tb := newVote(t, RoleCivilian, RoleCivilian, RoleCivilian, RoleCivilian, RoleCivilian, RoleUndercover)
	tb.votes([2]int{0, 1}, [2]int{1, 0}, [2]int{2, 1}, [2]int{3, 0}, [2]int{4, 1}, [2]int{5, 0})
	tb.leave(1)
	tb.must(tb.ids[0], Continue{})
	if tb.phase() != PhaseClue {
		t.Errorf("phase = %q, want %q with one finalist left", tb.phase(), PhaseClue)
	}
}

func TestIdleCountsOnlyWhileEveryoneIsAway(t *testing.T) {
	tb := newTable(t, 1)
	tb.clock = tb.clock.Add(time.Hour)
	if got := tb.room.Idle(); got != 0 {
		t.Errorf("Idle() with a connected player = %v, want 0", got)
	}
	tb.room.Disconnect(tb.ids[0])
	tb.clock = tb.clock.Add(2 * time.Hour)
	if got := tb.room.Idle(); got != 2*time.Hour {
		t.Errorf("Idle() = %v, want %v", got, 2*time.Hour)
	}
}

func TestIdleStartsWhenTheLastConnectedPlayerLeaves(t *testing.T) {
	tb := newTable(t, 2)
	tb.room.Disconnect(tb.ids[1])
	tb.clock = tb.clock.Add(time.Hour)
	tb.leave(0)
	if got := tb.room.Idle(); got != 0 {
		t.Errorf("Idle() right after the host left = %v, want 0", got)
	}
}

func TestARoomIsAbandonedOnceNobodyCanReturn(t *testing.T) {
	tb := newGame(t, RoleCivilian, RoleCivilian, RoleUndercover)
	tb.room.Disconnect(tb.ids[2])
	tb.leave(0)
	tb.leave(1)
	if tb.room.Abandoned() {
		t.Error("Abandoned() = true, want false while a disconnected player can return")
	}
	tb.leave(2)
	if !tb.room.Abandoned() {
		t.Error("Abandoned() = false, want true")
	}
	if err := tb.room.Leave(tb.ids[2]); !errors.Is(err, ErrNotInRoom) {
		t.Errorf("Leave() twice error = %v, want %v", err, ErrNotInRoom)
	}
}

package game

import (
	"errors"
	"maps"
	"slices"
	"testing"
)

func resultOf(t *testing.T, view View) VoteResult {
	t.Helper()
	stage, ok := view.Stage.(ResultView)
	if !ok {
		t.Fatalf("stage = %+v, want a vote result", view.Stage)
	}
	return stage.Result
}

func TestCastVoteRejectsInvalidBallots(t *testing.T) {
	tb := newVote(t, RoleCivilian, RoleCivilian, RoleCivilian, RoleCivilian, RoleUndercover)
	tb.votes([2]int{0, 3}, [2]int{1, 3}, [2]int{2, 3}, [2]int{3, 0}, [2]int{4, 3})
	tb.must(tb.ids[0], Continue{})
	tb.giveAllClues()
	tb.votes([2]int{1, 0})
	for _, tc := range []struct {
		name          string
		voter, target PlayerID
		want          error
	}{
		{name: "themselves", voter: tb.ids[0], target: tb.ids[0], want: ErrSelfVote},
		{name: "an eliminated player", voter: tb.ids[0], target: tb.ids[3], want: ErrVoteTarget},
		{name: "a stranger", voter: tb.ids[0], target: "stranger", want: ErrVoteTarget},
		{name: "a second time", voter: tb.ids[1], target: tb.ids[2], want: ErrAlreadyVoted},
		{name: "after elimination", voter: tb.ids[3], target: tb.ids[0], want: ErrEliminated},
	} {
		if err := tb.act(tc.voter, CastVote{Target: tc.target}); !errors.Is(err, tc.want) {
			t.Errorf("CastVote(%s) error = %v, want %v", tc.name, err, tc.want)
		}
	}
}

func TestVotesStayPrivateUntilEveryoneHasVoted(t *testing.T) {
	tb := newVote(t, RoleCivilian, RoleCivilian, RoleCivilian, RoleUndercover)
	tb.votes([2]int{0, 1}, [2]int{1, 0}, [2]int{2, 1})
	want := VoteView{Cast: 3, SelfVoted: true}
	got, ok := tb.view(0).Stage.(VoteView)
	if !ok || got.Cast != want.Cast || got.SelfVoted != want.SelfVoted || got.Runoff || !slices.Equal(got.Candidates, tb.ids) {
		t.Errorf("voter's stage = %+v, want %+v with every player as a candidate", got, want)
	}
	if got, ok := tb.view(3).Stage.(VoteView); !ok || got.SelfVoted {
		t.Errorf("waiting player's stage = %+v, want a vote still to cast", got)
	}

	tb.votes([2]int{3, 1})
	result := resultOf(t, tb.view(0))
	if want := map[PlayerID]int{tb.ids[1]: 3, tb.ids[0]: 1}; !maps.Equal(result.Counts, want) {
		t.Errorf("Counts = %v, want %v", result.Counts, want)
	}
	if want := (Elimination{PlayerID: tb.ids[1], Role: RoleCivilian}); result.Eliminated == nil || *result.Eliminated != want {
		t.Errorf("Eliminated = %+v, want %+v", result.Eliminated, want)
	}
}

func TestHostClosesTheVoteWithoutDisconnectedPlayers(t *testing.T) {
	tb := newVote(t, RoleCivilian, RoleCivilian, RoleCivilian, RoleUndercover)
	tb.room.Disconnect(tb.ids[3])
	tb.votes([2]int{0, 1}, [2]int{1, 0})
	if err := tb.act(tb.ids[0], CloseVote{}); !errors.Is(err, ErrVotesPending) {
		t.Errorf("CloseVote before a connected player voted error = %v, want %v", err, ErrVotesPending)
	}
	tb.votes([2]int{2, 1})
	if err := tb.act(tb.ids[1], CloseVote{}); !errors.Is(err, ErrHostOnly) {
		t.Errorf("CloseVote by a guest error = %v, want %v", err, ErrHostOnly)
	}
	tb.must(tb.ids[0], CloseVote{})
	if result := resultOf(t, tb.view(0)); result.Eliminated == nil || result.Eliminated.PlayerID != tb.ids[1] {
		t.Errorf("Eliminated = %+v, want Player 1", result.Eliminated)
	}
}

func TestHostCannotCloseAVoteNobodyCast(t *testing.T) {
	tb := newVote(t, RoleCivilian, RoleCivilian, RoleCivilian, RoleCivilian, RoleUndercover)
	tb.votes([2]int{0, 1}, [2]int{1, 0}, [2]int{2, 0}, [2]int{3, 0}, [2]int{4, 0})
	tb.must(tb.ids[0], Continue{})
	tb.giveAllClues()
	for _, index := range []int{1, 2, 3, 4} {
		tb.room.Disconnect(tb.ids[index])
	}
	if err := tb.act(tb.ids[0], CloseVote{}); !errors.Is(err, ErrNoVotes) {
		t.Errorf("CloseVote without votes error = %v, want %v", err, ErrNoVotes)
	}
}

func TestATieLeadsToARunoffBetweenTheLeaders(t *testing.T) {
	tb := newVote(t, RoleCivilian, RoleCivilian, RoleCivilian, RoleUndercover)
	tb.votes([2]int{0, 1}, [2]int{1, 0}, [2]int{2, 1}, [2]int{3, 0})
	result := resultOf(t, tb.view(0))
	leaders := []PlayerID{tb.ids[0], tb.ids[1]}
	if result.Eliminated != nil || !slices.Equal(result.Tied, leaders) {
		t.Errorf("tied result = %+v, want nobody eliminated and %v tied", result, leaders)
	}
	if err := tb.act(tb.ids[1], Continue{}); !errors.Is(err, ErrHostOnly) {
		t.Errorf("Continue by a guest error = %v, want %v", err, ErrHostOnly)
	}
	tb.must(tb.ids[0], Continue{})
	if stage, ok := tb.view(0).Stage.(VoteView); !ok || !slices.Equal(stage.Candidates, leaders) || stage.Cast != 0 || !stage.Runoff {
		t.Errorf("runoff = %+v, want a new vote between %v", tb.view(0).Stage, leaders)
	}
	if err := tb.act(tb.ids[0], CastVote{Target: tb.ids[2]}); !errors.Is(err, ErrVoteTarget) {
		t.Errorf("CastVote(outside the runoff) error = %v, want %v", err, ErrVoteTarget)
	}
}

func TestTheNextRoundStartsWithoutTheEliminatedPlayer(t *testing.T) {
	tb := newVote(t, RoleCivilian, RoleCivilian, RoleCivilian, RoleCivilian, RoleUndercover)
	tb.votes([2]int{0, 1}, [2]int{1, 0}, [2]int{2, 1}, [2]int{3, 1}, [2]int{4, 1})
	tb.must(tb.ids[0], Continue{})
	if view := tb.view(0); view.Stage.Phase() != PhaseClue || view.Round != 2 {
		t.Errorf("after Continue = phase %q round %d, want the clues of round 2", view.Stage.Phase(), view.Round)
	}
	if stage := tb.room.stage.(*clueStage); slices.Contains(stage.queue, tb.ids[1]) {
		t.Errorf("speakers = %v, want the eliminated %s left out", stage.queue, tb.ids[1])
	}
}

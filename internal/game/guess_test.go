package game

import (
	"errors"
	"strings"
	"testing"
)

// newGuess votes out White Guy, who sits at index 4 of 6.
func newGuess(t *testing.T) *table {
	t.Helper()
	tb := newVote(t, RoleCivilian, RoleCivilian, RoleCivilian, RoleCivilian, RoleWhiteGuy, RoleUndercover)
	tb.votes([2]int{0, 4}, [2]int{1, 4}, [2]int{2, 4}, [2]int{3, 4}, [2]int{4, 0}, [2]int{5, 4})
	if tb.phase() != PhaseGuess {
		t.Fatalf("phase = %q, want %q", tb.phase(), PhaseGuess)
	}
	return tb
}

func TestACorrectGuessWinsAlone(t *testing.T) {
	tb := newGuess(t)
	tb.room.words = Words{Civilian: "Netflix", Undercover: "YouTube"}
	tb.must(tb.ids[4], GuessWord{Text: "  nETFLIX "})
	stage := finishOf(t, tb.view(0))
	if stage.Winner != TeamWhiteGuy {
		t.Errorf("Winner = %q, want %q", stage.Winner, TeamWhiteGuy)
	}
	if want := (Guess{Text: "nETFLIX", Correct: true}); stage.LastVote == nil || stage.LastVote.Guess == nil || *stage.LastVote.Guess != want {
		t.Errorf("LastVote = %+v, want the guess %+v", stage.LastVote, want)
	}
}

func TestAWrongGuessResumesTheGame(t *testing.T) {
	tb := newGuess(t)
	tb.must(tb.ids[4], GuessWord{Text: tb.room.words.Undercover})
	result := resultOf(t, tb.view(0))
	if result.Guess == nil || result.Guess.Correct || result.Eliminated.PlayerID != tb.ids[4] {
		t.Errorf("result = %+v, want White Guy eliminated with a wrong guess", result)
	}
	tb.must(tb.ids[0], Continue{})
	if tb.phase() != PhaseClue {
		t.Errorf("phase after Continue = %q, want %q", tb.phase(), PhaseClue)
	}
}

func TestAWrongGuessCanEndTheGame(t *testing.T) {
	tb := newVote(t, RoleCivilian, RoleCivilian, RoleWhiteGuy)
	tb.votes([2]int{0, 2}, [2]int{1, 2}, [2]int{2, 0})
	tb.must(tb.ids[2], GuessWord{Text: "wrong"})
	stage := finishOf(t, tb.view(0))
	if stage.Winner != TeamCivilian || stage.LastVote == nil || stage.LastVote.Guess == nil {
		t.Errorf("stage = %+v, want civilians to win with the wrong guess shown", stage)
	}
}

func TestOnlyWhiteGuyGuessesAndAnInvalidAnswerKeepsTheChance(t *testing.T) {
	tb := newGuess(t)
	if err := tb.act(tb.ids[0], GuessWord{Text: "word"}); !errors.Is(err, ErrNotGuesser) {
		t.Errorf("GuessWord by a civilian error = %v, want %v", err, ErrNotGuesser)
	}
	for _, text := range []string{" ", strings.Repeat("ก", 81)} {
		if err := tb.act(tb.ids[4], GuessWord{Text: text}); !errors.Is(err, Error{Code: CodeTextLength, Limit: 80}) {
			t.Errorf("GuessWord(%d characters) error = %v, want a length error", len([]rune(text)), err)
		}
	}
	if tb.phase() != PhaseGuess {
		t.Errorf("phase = %q, want the guess still open", tb.phase())
	}
}

func TestHostSkipsOnlyADisconnectedGuesser(t *testing.T) {
	tb := newGuess(t)
	if err := tb.act(tb.ids[0], SkipGuess{}); !errors.Is(err, ErrGuesserConnected) {
		t.Errorf("SkipGuess(connected) error = %v, want %v", err, ErrGuesserConnected)
	}
	tb.room.Disconnect(tb.ids[4])
	if tb.phase() != PhaseGuess {
		t.Errorf("phase after disconnecting = %q, want the guess kept", tb.phase())
	}
	if err := tb.act(tb.ids[1], SkipGuess{}); !errors.Is(err, ErrHostOnly) {
		t.Errorf("SkipGuess by a guest error = %v, want %v", err, ErrHostOnly)
	}
	tb.must(tb.ids[0], SkipGuess{})
	if result := resultOf(t, tb.view(0)); result.Guess != nil {
		t.Errorf("Guess = %+v, want none after a skip", result.Guess)
	}
}

func TestADisconnectedGuesserRecoversAndAnswers(t *testing.T) {
	tb := newGuess(t)
	tb.room.Disconnect(tb.ids[4])
	if _, err := tb.room.Recover("Player 4", testPIN); err != nil {
		t.Fatal(err)
	}
	tb.must(tb.ids[4], GuessWord{Text: tb.room.words.Civilian})
	if stage := finishOf(t, tb.view(0)); stage.Winner != TeamWhiteGuy {
		t.Errorf("Winner = %q, want %q", stage.Winner, TeamWhiteGuy)
	}
}

func TestLeavingForfeitsTheGuess(t *testing.T) {
	tb := newGuess(t)
	tb.leave(4)
	if result := resultOf(t, tb.view(0)); result.Guess != nil {
		t.Errorf("Guess = %+v, want none after leaving", result.Guess)
	}
}

func TestAnotherDepartureWaitsForTheGuess(t *testing.T) {
	tb := newGuess(t)
	tb.leave(5)
	if tb.phase() != PhaseGuess {
		t.Fatalf("phase = %q, want the guess to finish first", tb.phase())
	}
	tb.must(tb.ids[4], GuessWord{Text: "wrong"})
	if stage := finishOf(t, tb.view(0)); stage.Winner != TeamCivilian {
		t.Errorf("Winner = %q, want %q", stage.Winner, TeamCivilian)
	}
}

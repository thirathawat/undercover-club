package game

import (
	"fmt"
	"testing"
	"time"
)

const testPIN = "012345"

// table is a room under test together with the people sitting around it.
type table struct {
	t     *testing.T
	room  *Room
	clock time.Time
	ids   []PlayerID
}

// newTable seats count connected players; ids[0] is the host.
func newTable(t *testing.T, count int) *table {
	t.Helper()
	tb := &table{t: t, clock: time.Date(2026, 1, 2, 3, 4, 5, 0, time.UTC)}
	tb.room = NewRoom("ABC234", func() time.Time { return tb.clock })
	for i := range count {
		session, err := tb.room.Join(NewPlayer{Name: fmt.Sprintf("Player %d", i), PIN: testPIN})
		if err != nil {
			t.Fatalf("Join(Player %d) error = %v", i, err)
		}
		tb.ids = append(tb.ids, session.PlayerID)
	}
	return tb
}

// newGame deals one role to each player and leaves the room on the reveal stage.
func newGame(t *testing.T, roles ...Role) *table {
	t.Helper()
	tb := newTable(t, len(roles))
	tb.must(tb.ids[0], StartGame{})
	for i, role := range roles {
		tb.room.players[i].role = role
	}
	return tb
}

// newClueRound plays the reveal stage so the first round of clues can begin.
func newClueRound(t *testing.T, roles ...Role) *table {
	t.Helper()
	tb := newGame(t, roles...)
	for _, id := range tb.ids {
		tb.must(id, ConfirmSecret{})
	}
	return tb
}

// newVote plays every clue of the first round so voting can begin.
func newVote(t *testing.T, roles ...Role) *table {
	t.Helper()
	tb := newClueRound(t, roles...)
	tb.giveAllClues()
	return tb
}

func (tb *table) giveAllClues() {
	tb.t.Helper()
	for tb.phase() == PhaseClue {
		tb.must(tb.speaker(), GiveClue{Text: "a clue"})
	}
}

func (tb *table) act(id PlayerID, command Command) error {
	return tb.room.Do(id, tb.room.stageID, command)
}

func (tb *table) must(id PlayerID, command Command) {
	tb.t.Helper()
	if err := tb.act(id, command); err != nil {
		tb.t.Fatalf("%T by %s error = %v", command, id, err)
	}
}

// votes casts one vote per entry; an entry holds the indexes of voter and target.
func (tb *table) votes(ballots ...[2]int) {
	tb.t.Helper()
	for _, ballot := range ballots {
		tb.must(tb.ids[ballot[0]], CastVote{Target: tb.ids[ballot[1]]})
	}
}

func (tb *table) leave(index int) {
	tb.t.Helper()
	if err := tb.room.Leave(tb.ids[index]); err != nil {
		tb.t.Fatalf("Leave(Player %d) error = %v", index, err)
	}
}

func (tb *table) view(index int) View {
	tb.t.Helper()
	view, err := tb.room.View(tb.ids[index])
	if err != nil {
		tb.t.Fatalf("View(Player %d) error = %v", index, err)
	}
	return view
}

func (tb *table) phase() Phase { return tb.room.stage.viewFor(tb.room, "").Phase() }

func (tb *table) speaker() PlayerID {
	tb.t.Helper()
	stage, ok := tb.room.stage.(*clueStage)
	if !ok {
		tb.t.Fatalf("speaker() in phase %q, want %q", tb.phase(), PhaseClue)
	}
	return stage.speaker()
}

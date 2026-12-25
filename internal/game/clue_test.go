package game

import (
	"errors"
	"slices"
	"strings"
	"testing"
)

func TestEveryLivingPlayerGivesOneClue(t *testing.T) {
	tb := newClueRound(t, RoleCivilian, RoleCivilian, RoleUndercover)
	speakers := []PlayerID{}
	for tb.phase() == PhaseClue {
		speakers = append(speakers, tb.speaker())
		tb.must(tb.speaker(), GiveClue{Text: "  a clue  "})
	}
	slices.Sort(speakers)
	want := slices.Sorted(slices.Values(tb.ids))
	if !slices.Equal(speakers, want) {
		t.Errorf("speakers = %v, want each of %v once", speakers, want)
	}
	view := tb.view(0)
	if view.Stage.Phase() != PhaseVote {
		t.Errorf("phase after the last clue = %q, want %q", view.Stage.Phase(), PhaseVote)
	}
	if len(view.History) != 3 || view.History[0].Text != "a clue" || view.History[0].ID == view.History[1].ID {
		t.Errorf("History = %+v, want three trimmed clues with their own IDs", view.History)
	}
}

func TestGiveClueRejectsTheWrongSpeakerAndText(t *testing.T) {
	tb := newClueRound(t, RoleCivilian, RoleCivilian, RoleUndercover)
	speaker := tb.speaker()
	waiting := tb.ids[slices.IndexFunc(tb.ids, func(id PlayerID) bool { return id != speaker })]
	tooLong := Error{Code: CodeTextLength, Limit: 80}
	for _, tc := range []struct {
		name string
		by   PlayerID
		text string
		want error
	}{
		{name: "not their turn", by: waiting, text: "clue", want: ErrNotSpeaker},
		{name: "blank", by: speaker, text: " ", want: tooLong},
		{name: "81 characters", by: speaker, text: strings.Repeat("ก", 81), want: tooLong},
		{name: "80 characters", by: speaker, text: strings.Repeat("ก", 80)},
	} {
		if err := tb.act(tc.by, GiveClue{Text: tc.text}); !errors.Is(err, tc.want) {
			t.Errorf("GiveClue(%s) error = %v, want %v", tc.name, err, tc.want)
		}
	}
}

func TestWhiteGuyNeverOpensTheFirstRound(t *testing.T) {
	for range 100 {
		tb := newClueRound(t, RoleWhiteGuy, RoleCivilian, RoleCivilian, RoleCivilian, RoleUndercover)
		if tb.speaker() == tb.ids[0] {
			t.Fatal("White Guy opened the first round")
		}
	}
}

func TestHostSkipsOnlyADisconnectedSpeaker(t *testing.T) {
	tb := newClueRound(t, RoleCivilian, RoleCivilian, RoleUndercover)
	speaker := tb.speaker()
	if err := tb.act(tb.room.hostID, SkipSpeaker{}); !errors.Is(err, ErrSpeakerConnected) {
		t.Errorf("SkipSpeaker(connected) error = %v, want %v", err, ErrSpeakerConnected)
	}
	tb.room.Disconnect(speaker)
	guest := tb.ids[slices.IndexFunc(tb.ids, func(id PlayerID) bool { return id != tb.room.hostID && id != speaker })]
	if err := tb.act(guest, SkipSpeaker{}); !errors.Is(err, ErrHostOnly) {
		t.Errorf("SkipSpeaker by a guest error = %v, want %v", err, ErrHostOnly)
	}
	tb.must(tb.room.hostID, SkipSpeaker{})
	if tb.speaker() == speaker {
		t.Error("the skipped player is still the speaker")
	}
	history := tb.view(0).History
	if len(history) != 1 || !history[0].Skipped || history[0].PlayerID != speaker || history[0].Text != "" {
		t.Errorf("History = %+v, want one skipped turn of %s", history, speaker)
	}
}

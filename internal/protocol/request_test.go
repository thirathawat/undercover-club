package protocol

import (
	"encoding/json"
	"errors"
	"os"
	"testing"

	"github.com/thirathawat/undercover-club/internal/game"
)

func TestParseRequestUnderstandsEveryType(t *testing.T) {
	mint := game.NewPlayer{Name: "Mint", Avatar: 2, PIN: "012345"}
	settings := game.Settings{Category: game.CategoryFood, Undercovers: 2, WhiteGuys: 1}
	want := []Request{
		{ID: "1", Action: Create{Player: mint}},
		{ID: "2", Action: Join{Code: "ABC234", Player: mint}},
		{ID: "3", Action: Resume{Code: "ABC234", Token: "secret"}},
		{ID: "4", Action: Recover{Code: "ABC234", Name: "Mint", PIN: "012345"}},
		{ID: "5", Action: Leave{}},
		{ID: "6", Action: Play{StageID: "s1", Command: game.UpdateSettings{Settings: settings}}},
		{ID: "7", Action: Play{StageID: "s1", Command: game.StartGame{}}},
		{ID: "8", Action: Play{StageID: "s1", Command: game.ConfirmSecret{}}},
		{ID: "9", Action: Play{StageID: "s1", Command: game.GiveClue{Text: "sweet"}}},
		{ID: "10", Action: Play{StageID: "s1", Command: game.SkipSpeaker{}}},
		{ID: "11", Action: Play{StageID: "s1", Command: game.CastVote{Target: "p2"}}},
		{ID: "12", Action: Play{StageID: "s1", Command: game.CloseVote{}}},
		{ID: "13", Action: Play{StageID: "s1", Command: game.GuessWord{Text: "tea"}}},
		{ID: "14", Action: Play{StageID: "s1", Command: game.SkipGuess{}}},
		{ID: "15", Action: Play{StageID: "s1", Command: game.Continue{}}},
		{ID: "16", Action: Play{StageID: "s1", Command: game.PlayAgain{}}},
		{ID: "17", Action: Play{StageID: "s1", Command: game.RemovePlayer{Target: "p2"}}},
	}

	data, err := os.ReadFile("testdata/requests.json")
	if err != nil {
		t.Fatal(err)
	}
	var samples []json.RawMessage
	if err := json.Unmarshal(data, &samples); err != nil {
		t.Fatal(err)
	}
	if len(samples) != len(want) || len(samples) != len(parsers) {
		t.Fatalf("requests.json has %d samples, want one for each of %d expectations and %d parsers", len(samples), len(want), len(parsers))
	}
	for index, sample := range samples {
		got, err := ParseRequest(sample)
		if err != nil || got != want[index] {
			t.Errorf("ParseRequest(%s) = %+v, %v, want %+v", sample, got, err, want[index])
		}
	}
}

func TestParseRequestRejectsAnythingElse(t *testing.T) {
	for _, tc := range []struct{ name, data, wantID string }{
		{name: "not JSON", data: `{`},
		{name: "no ID", data: `{"type":"leave"}`},
		{name: "long ID", data: `{"id":"12345678901234567890123456789012345","type":"leave"}`},
		{name: "unknown type", data: `{"id":"7","type":"cheat"}`, wantID: "7"},
		{name: "wrong field type", data: `{"id":"7","type":"giveClue","stageId":"s1","text":5}`, wantID: "7"},
		{name: "trailing data", data: `{"id":"7","type":"leave"} {}`},
	} {
		got, err := ParseRequest([]byte(tc.data))
		if !errors.Is(err, ErrRequestInvalid) || got.ID != tc.wantID {
			t.Errorf("ParseRequest(%s) = ID %q, %v, want ID %q, %v", tc.name, got.ID, err, tc.wantID, ErrRequestInvalid)
		}
	}
}

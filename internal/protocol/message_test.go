package protocol

import (
	"bytes"
	"encoding/json"
	"flag"
	"os"
	"path/filepath"
	"testing"

	"github.com/thirathawat/undercover-club/internal/game"
)

var update = flag.Bool("update", false, "rewrite the JSON samples shared with the web app")

// The web app decodes the same files, so a changed message fails on both sides.
func TestMessagesMatchTheSharedSamples(t *testing.T) {
	players := []game.PlayerView{
		{ID: "p1", Name: "Mint", Avatar: 1, Connected: true, Alive: true},
		{ID: "p2", Name: "Beam", Avatar: 2, Alive: true},
		{ID: "p3", Name: "Fah", Avatar: 3, Connected: true, Role: game.RoleWhiteGuy},
	}
	tie := game.VoteResult{
		Counts: map[game.PlayerID]int{"p1": 1, "p2": 1},
		Tied:   []game.PlayerID{"p1", "p2"},
	}
	whiteGuyOut := game.VoteResult{
		Counts:     map[game.PlayerID]int{"p3": 2, "p1": 1},
		Eliminated: &game.Elimination{PlayerID: "p3", Role: game.RoleWhiteGuy},
	}
	wrongGuess := whiteGuyOut
	wrongGuess.Guess = &game.Guess{Text: "โกโก้", Correct: false}

	state := func(stage game.StageView, secret game.Secret) State {
		return NewState(game.View{
			Code:     "ABC234",
			HostID:   "p1",
			StageID:  "s1",
			Game:     1,
			Round:    2,
			Settings: game.Settings{Category: game.CategoryMix, Undercovers: 1, WhiteGuys: 1},
			Players:  players,
			Self:     game.SelfView{ID: "p1", Secret: secret},
			Stage:    stage,
			History: []game.HistoryEntry{
				{ID: 1, Game: 1, Round: 1, PlayerID: "p1", Name: "Mint", Avatar: 1, Text: "หวาน"},
				{ID: 2, Game: 1, Round: 1, PlayerID: "p2", Name: "Beam", Avatar: 2, Skipped: true},
			},
		})
	}
	word := game.Secret{Kind: game.SecretWord, Word: "กาแฟ"}
	revealed := state(game.RevealView{}, word)
	revealed.Room.Players[0].Ready = true
	lobby := NewState(game.View{
		Code:     "ABC234",
		HostID:   "p1",
		StageID:  "s1",
		Settings: game.Settings{Category: game.CategoryMix, Undercovers: 1},
		Players:  players[:1],
		Self:     game.SelfView{ID: "p1", Secret: game.Secret{Kind: game.SecretNone}},
		Stage:    game.LobbyView{},
	})

	for name, message := range map[string]any{
		"reply-seated":        NewSeatedReply("1", "ABC234", game.Session{PlayerID: "p1", Token: "secret"}),
		"reply-done":          NewReply("2"),
		"reply-refused":       NewRefusal("3", game.ErrHostOnly),
		"reply-refused-limit": NewRefusal("4", game.Error{Code: game.CodeTextLength, Limit: 80}),
		"removed-by-host":     NewRemoved(RemovedByHost),
		"removed-replaced":    NewRemoved(RemovedReplaced),
		"state-lobby":         lobby,
		"state-reveal":        revealed,
		"state-clue":          state(game.ClueView{SpeakerID: "p2"}, word),
		"state-vote":          state(game.VoteView{Candidates: []game.PlayerID{"p1", "p2"}, Runoff: true, Cast: 1, SelfVoted: true}, word),
		"state-result-tie":    state(game.ResultView{Result: tie}, word),
		"state-result-guess":  state(game.ResultView{Result: wrongGuess}, word),
		"state-guess":         state(game.GuessView{Result: whiteGuyOut}, game.Secret{Kind: game.SecretWhiteGuy}),
		"state-finished": state(game.FinishedView{
			Winner:   game.TeamCivilian,
			Words:    game.Words{Civilian: "กาแฟ", Undercover: "โกโก้"},
			LastVote: &wrongGuess,
		}, word),
		"state-finished-departure": state(game.FinishedView{
			Winner: game.TeamInfiltrators,
			Words:  game.Words{Civilian: "กาแฟ", Undercover: "โกโก้"},
		}, word),
	} {
		t.Run(name, func(t *testing.T) {
			got, err := json.MarshalIndent(message, "", "  ")
			if err != nil {
				t.Fatal(err)
			}
			got = append(got, '\n')
			path := filepath.Join("testdata", "messages", name+".json")
			if *update {
				if err := os.WriteFile(path, got, 0o600); err != nil {
					t.Fatal(err)
				}
			}
			want, err := os.ReadFile(path)
			if err != nil {
				t.Fatal(err)
			}
			if !bytes.Equal(got, want) {
				t.Errorf("message = %s, want %s", got, want)
			}
		})
	}
}

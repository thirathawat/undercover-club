package protocol

import (
	"fmt"

	"github.com/thirathawat/undercover-club/internal/game"
)

// State is the whole room as one player may see it.
type State struct {
	Type string   `json:"type"`
	Room roomJSON `json:"room"`
}

type roomJSON struct {
	Code     string        `json:"code"`
	HostID   game.PlayerID `json:"hostId"`
	StageID  string        `json:"stageId"`
	Game     int           `json:"game"`
	Round    int           `json:"round"`
	Settings settingsJSON  `json:"settings"`
	Players  []playerJSON  `json:"players"`
	Self     selfJSON      `json:"self"`
	Stage    any           `json:"stage"`
	History  []entryJSON   `json:"history"`
}

type playerJSON struct {
	ID        game.PlayerID `json:"id"`
	Name      string        `json:"name"`
	Avatar    int           `json:"avatar"`
	Connected bool          `json:"connected"`
	Alive     bool          `json:"alive"`
	Ready     bool          `json:"ready"`
	Role      game.Role     `json:"role,omitempty"`
}

type selfJSON struct {
	ID     game.PlayerID `json:"id"`
	Secret secretJSON    `json:"secret"`
}

type secretJSON struct {
	Kind game.SecretKind `json:"kind"`
	Word string          `json:"word,omitempty"`
}

type entryJSON struct {
	ID       int           `json:"id"`
	Game     int           `json:"game"`
	Round    int           `json:"round"`
	PlayerID game.PlayerID `json:"playerId"`
	Name     string        `json:"name"`
	Avatar   int           `json:"avatar"`
	Text     string        `json:"text"`
	Skipped  bool          `json:"skipped"`
}

type stageJSON struct {
	Phase game.Phase `json:"phase"`
}

type clueStageJSON struct {
	stageJSON
	SpeakerID game.PlayerID `json:"speakerId"`
}

type voteStageJSON struct {
	stageJSON
	Candidates []game.PlayerID `json:"candidates"`
	Runoff     bool            `json:"runoff"`
	Cast       int             `json:"cast"`
	SelfVoted  bool            `json:"selfVoted"`
}

// resultStageJSON serves both the result and the guess that can follow it.
type resultStageJSON struct {
	stageJSON
	Result resultJSON `json:"result"`
}

type finishedStageJSON struct {
	stageJSON
	Winner   game.Team   `json:"winner"`
	Words    wordsJSON   `json:"words"`
	LastVote *resultJSON `json:"lastVote"`
}

type wordsJSON struct {
	Civilian   string `json:"civilian"`
	Undercover string `json:"undercover"`
}

type resultJSON struct {
	Counts     map[game.PlayerID]int `json:"counts"`
	Eliminated *eliminationJSON      `json:"eliminated"`
	Guess      *guessJSON            `json:"guess"`
}

type eliminationJSON struct {
	PlayerID game.PlayerID `json:"playerId"`
	Role     game.Role     `json:"role"`
}

type guessJSON struct {
	Text    string `json:"text"`
	Correct bool   `json:"correct"`
}

// NewState returns the message that shows view to its player.
func NewState(view game.View) State {
	room := roomJSON{
		Code:     view.Code,
		HostID:   view.HostID,
		StageID:  view.StageID,
		Game:     view.Game,
		Round:    view.Round,
		Settings: settingsJSON(view.Settings),
		Players:  make([]playerJSON, len(view.Players)),
		Self:     selfJSON{ID: view.Self.ID, Secret: secretJSON(view.Self.Secret)},
		Stage:    newStage(view.Stage),
		History:  make([]entryJSON, len(view.History)),
	}
	for index, player := range view.Players {
		room.Players[index] = playerJSON(player)
	}
	for index, entry := range view.History {
		room.History[index] = entryJSON(entry)
	}
	return State{Type: "state", Room: room}
}

func newStage(view game.StageView) any {
	stage := stageJSON{Phase: view.Phase()}
	switch view := view.(type) {
	case game.LobbyView, game.RevealView:
		return stage
	case game.ClueView:
		return clueStageJSON{stageJSON: stage, SpeakerID: view.SpeakerID}
	case game.VoteView:
		return voteStageJSON{
			stageJSON:  stage,
			Candidates: view.Candidates,
			Runoff:     view.Runoff,
			Cast:       view.Cast,
			SelfVoted:  view.SelfVoted,
		}
	case game.ResultView:
		return resultStageJSON{stageJSON: stage, Result: newResult(view.Result)}
	case game.GuessView:
		return resultStageJSON{stageJSON: stage, Result: newResult(view.Result)}
	case game.FinishedView:
		finished := finishedStageJSON{stageJSON: stage, Winner: view.Winner, Words: wordsJSON(view.Words)}
		if view.LastVote != nil {
			result := newResult(*view.LastVote)
			finished.LastVote = &result
		}
		return finished
	default:
		panic(fmt.Sprintf("protocol: no message for %T", view))
	}
}

func newResult(result game.VoteResult) resultJSON {
	return resultJSON{
		Counts:     result.Counts,
		Eliminated: (*eliminationJSON)(result.Eliminated),
		Guess:      (*guessJSON)(result.Guess),
	}
}

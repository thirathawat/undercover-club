// Package protocol translates between the JSON on the wire and the game rules.
package protocol

import (
	"encoding/json"

	"github.com/thirathawat/undercover-club/internal/game"
)

const maxRequestIDLength = 32

// ErrRequestInvalid is a request this version of the server does not understand.
var ErrRequestInvalid = game.Error{Code: "REQUEST_INVALID"}

// Request is one message from a phone. Its ID links the reply to it.
type Request struct {
	ID     string
	Action Action
}

// Action is one of Create, Join, Resume, Recover, Leave and Play.
type Action interface{ isAction() }

// Create opens a new room and takes its first seat.
type Create struct{ Player game.NewPlayer }

// Join takes a new seat in an existing room.
type Join struct {
	Code   string
	Player game.NewPlayer
}

// Resume returns to a seat with the token saved on this phone.
type Resume struct{ Code, Token string }

// Recover returns to a seat from another phone.
type Recover struct{ Code, Name, PIN string }

// Leave gives up the sender's seat.
type Leave struct{}

// Play is a command for the stage the sender was looking at.
type Play struct {
	StageID string
	Command game.Command
}

func (Create) isAction()  {}
func (Join) isAction()    {}
func (Resume) isAction()  {}
func (Recover) isAction() {}
func (Leave) isAction()   {}
func (Play) isAction()    {}

type requestJSON struct {
	ID   string `json:"id"`
	Type string `json:"type"`
}

type newPlayerJSON struct {
	Name   string `json:"name"`
	Avatar int    `json:"avatar"`
	PIN    string `json:"pin"`
}

func (p newPlayerJSON) player() game.NewPlayer { return game.NewPlayer(p) }

type settingsJSON struct {
	Category    game.Category `json:"category"`
	Undercovers int           `json:"undercovers"`
	WhiteGuys   int           `json:"whiteGuys"`
}

type noFields struct{}

type textFields struct {
	Text string `json:"text"`
}

type targetFields struct {
	TargetID game.PlayerID `json:"targetId"`
}

// parsers holds how to read each request type.
var parsers = map[string]func(data []byte) (Action, error){
	"create": parser(func(f newPlayerJSON) Action { return Create{Player: f.player()} }),
	"join": parser(func(f struct {
		Code string `json:"code"`
		newPlayerJSON
	}) Action {
		return Join{Code: f.Code, Player: f.player()}
	}),
	"resume": parser(func(f struct {
		Code  string `json:"code"`
		Token string `json:"token"`
	}) Action {
		return Resume(f)
	}),
	"recover": parser(func(f struct {
		Code string `json:"code"`
		Name string `json:"name"`
		PIN  string `json:"pin"`
	}) Action {
		return Recover(f)
	}),
	"leave": parser(func(noFields) Action { return Leave{} }),

	"updateSettings": playParser(func(f struct {
		Settings settingsJSON `json:"settings"`
	}) game.Command {
		return game.UpdateSettings{Settings: game.Settings(f.Settings)}
	}),
	"startGame":     playParser(func(noFields) game.Command { return game.StartGame{} }),
	"confirmSecret": playParser(func(noFields) game.Command { return game.ConfirmSecret{} }),
	"giveClue":      playParser(func(f textFields) game.Command { return game.GiveClue(f) }),
	"skipSpeaker":   playParser(func(noFields) game.Command { return game.SkipSpeaker{} }),
	"castVote":      playParser(func(f targetFields) game.Command { return game.CastVote{Target: f.TargetID} }),
	"closeVote":     playParser(func(noFields) game.Command { return game.CloseVote{} }),
	"guessWord":     playParser(func(f textFields) game.Command { return game.GuessWord(f) }),
	"skipGuess":     playParser(func(noFields) game.Command { return game.SkipGuess{} }),
	"continue":      playParser(func(noFields) game.Command { return game.Continue{} }),
	"playAgain":     playParser(func(noFields) game.Command { return game.PlayAgain{} }),
	"removePlayer":  playParser(func(f targetFields) game.Command { return game.RemovePlayer{Target: f.TargetID} }),
}

// ParseRequest reads one message. After ErrRequestInvalid the request still
// holds the ID when it was readable, so the refusal can be matched to it.
func ParseRequest(data []byte) (Request, error) {
	var envelope requestJSON
	if err := json.Unmarshal(data, &envelope); err != nil {
		return Request{}, ErrRequestInvalid
	}
	if envelope.ID == "" || len(envelope.ID) > maxRequestIDLength {
		return Request{}, ErrRequestInvalid
	}
	parse, known := parsers[envelope.Type]
	if !known {
		return Request{ID: envelope.ID}, ErrRequestInvalid
	}
	action, err := parse(data)
	if err != nil {
		return Request{ID: envelope.ID}, ErrRequestInvalid
	}
	return Request{ID: envelope.ID, Action: action}, nil
}

func parser[Fields any](build func(Fields) Action) func([]byte) (Action, error) {
	return func(data []byte) (Action, error) {
		var fields Fields
		if err := json.Unmarshal(data, &fields); err != nil {
			return nil, err
		}
		return build(fields), nil
	}
}

func playParser[Fields any](build func(Fields) game.Command) func([]byte) (Action, error) {
	return func(data []byte) (Action, error) {
		var stage struct {
			StageID string `json:"stageId"`
		}
		if err := json.Unmarshal(data, &stage); err != nil {
			return nil, err
		}
		var fields Fields
		if err := json.Unmarshal(data, &fields); err != nil {
			return nil, err
		}
		return Play{StageID: stage.StageID, Command: build(fields)}, nil
	}
}

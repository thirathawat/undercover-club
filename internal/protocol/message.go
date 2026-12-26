package protocol

import (
	"errors"
	"log/slog"

	"github.com/thirathawat/undercover-club/internal/game"
)

// Reply answers the request with the same ID.
type Reply struct {
	Type    string       `json:"type"`
	ID      string       `json:"id"`
	OK      bool         `json:"ok"`
	Session *sessionJSON `json:"session,omitempty"`
	Error   *errorJSON   `json:"error,omitempty"`
}

type sessionJSON struct {
	Code     string        `json:"code"`
	PlayerID game.PlayerID `json:"playerId"`
	Token    string        `json:"token"`
}

type errorJSON struct {
	Code  game.Code `json:"code"`
	Limit int       `json:"limit,omitempty"`
}

// NewReply says the request was carried out.
func NewReply(id string) Reply { return Reply{Type: "reply", ID: id, OK: true} }

// NewSeatedReply also hands over the session of the seat that was taken.
func NewSeatedReply(id, code string, session game.Session) Reply {
	reply := NewReply(id)
	reply.Session = &sessionJSON{Code: code, PlayerID: session.PlayerID, Token: session.Token}
	return reply
}

// NewRefusal explains a refused request. Anything but a game.Error is logged
// and hidden from the player.
func NewRefusal(id string, err error) Reply {
	var refusal game.Error
	if !errors.As(err, &refusal) {
		slog.Error("handle request", "error", err)
		refusal = game.Error{Code: "UNEXPECTED"}
	}
	return Reply{
		Type:  "reply",
		ID:    id,
		Error: &errorJSON{Code: refusal.Code, Limit: refusal.Limit},
	}
}

// RemovalReason says why a phone lost its seat.
type RemovalReason string

// Reasons a phone loses its seat.
const (
	RemovedByHost   RemovalReason = "byHost"
	RemovedReplaced RemovalReason = "replaced"
)

// Removed tells a phone that it no longer holds a seat.
type Removed struct {
	Type   string        `json:"type"`
	Reason RemovalReason `json:"reason"`
}

// NewRemoved returns a removal for the given reason.
func NewRemoved(reason RemovalReason) Removed { return Removed{Type: "removed", Reason: reason} }

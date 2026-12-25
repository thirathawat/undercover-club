package game

import "strings"

const (
	maxNameLength = 20
	avatarCount   = 12
)

// PlayerID identifies a player within one room.
type PlayerID string

// Role is what a player secretly is during one game.
type Role string

// Roles a player can be dealt. RoleHidden stands for a role the viewer may not know.
const (
	RoleHidden     Role = ""
	RoleCivilian   Role = "civilian"
	RoleUndercover Role = "undercover"
	RoleWhiteGuy   Role = "whiteGuy"
)

// NewPlayer is what someone chooses before taking a seat.
type NewPlayer struct {
	Name   string
	Avatar int
	PIN    string
}

// Session proves that its holder owns a seat.
type Session struct {
	PlayerID PlayerID
	Token    string
}

type player struct {
	id        PlayerID
	name      string
	avatar    int
	connected bool
	alive     bool
	role      Role
	// credential is nil once the player has left for good.
	credential *credential
}

func (p *player) hasLeft() bool { return p.credential == nil }

func (p *player) isNamed(name string) bool { return strings.EqualFold(p.name, name) }

func (p *player) session() Session {
	return Session{PlayerID: p.id, Token: p.credential.token}
}

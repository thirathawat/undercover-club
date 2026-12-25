// Package game holds the rules of Undercover. It knows nothing about networks,
// message formats or display text.
package game

import (
	"crypto/rand"
	"slices"
	"time"
)

// Room is one group of friends and the game they are playing. It is not safe
// for concurrent use.
type Room struct {
	code string
	now  func() time.Time
	// lastActive is when someone last disconnected or left.
	lastActive time.Time
	players    []*player
	hostID     PlayerID
	settings   Settings
	stage      stage
	// stageID changes whenever earlier commands stop making sense.
	stageID string
	game    int
	round   int
	words   Words
	history []HistoryEntry
}

// NewRoom opens an empty lobby. now supplies the time for idling and PIN limits.
func NewRoom(code string, now func() time.Time) *Room {
	r := &Room{
		code:       code,
		now:        now,
		lastActive: now(),
		settings:   Settings{Category: CategoryMix, Undercovers: 1},
	}
	r.enter(&lobbyStage{})
	return r
}

// Code is what players type to find the room.
func (r *Room) Code() string { return r.code }

// Join seats a new player, who becomes the host when no host is connected.
func (r *Room) Join(newcomer NewPlayer) (Session, error) {
	if _, err := currentStage[*lobbyStage](r); err != nil {
		return Session{}, ErrGameStarted
	}
	name, err := cleanText(newcomer.Name, maxNameLength)
	if err != nil {
		return Session{}, err
	}
	if newcomer.Avatar < 0 || newcomer.Avatar >= avatarCount {
		return Session{}, ErrAvatarUnknown
	}
	if r.playerNamed(name) != nil {
		return Session{}, ErrNameTaken
	}
	credential, err := newCredential(newcomer.PIN)
	if err != nil {
		return Session{}, err
	}
	p := &player{
		id:         PlayerID(rand.Text()),
		name:       name,
		avatar:     newcomer.Avatar,
		alive:      true,
		credential: credential,
	}
	r.players = append(r.players, p)
	return r.connect(p), nil
}

// Resume returns the player holding token to their seat.
func (r *Room) Resume(token string) (Session, error) {
	for _, p := range r.players {
		if !p.hasLeft() && p.credential.token == token {
			return r.connect(p), nil
		}
	}
	return Session{}, ErrSessionExpired
}

// Recover returns a player to their seat by name and PIN and replaces their
// token. A rejection never says which of the two was wrong. After too many
// wrong PINs for a player, ErrRecoveryPaused does reveal that the name exists.
func (r *Room) Recover(name, pin string) (Session, error) {
	name, err := cleanText(name, maxNameLength)
	if err != nil {
		return Session{}, ErrRecoveryRejected
	}
	p := r.playerNamed(name)
	if p == nil {
		return Session{}, ErrRecoveryRejected
	}
	if err := p.credential.recover(pin, r.now()); err != nil {
		return Session{}, err
	}
	return r.connect(p), nil
}

func (r *Room) connect(p *player) Session {
	p.connected = true
	if host := r.player(r.hostID); host == nil || !host.connected {
		r.hostID = p.id
	}
	return p.session()
}

// Disconnect keeps the player's seat but lets the game go on without them.
func (r *Room) Disconnect(id PlayerID) {
	p := r.player(id)
	if p == nil {
		return
	}
	p.connected = false
	if id == r.hostID {
		r.transferHost()
	}
	r.touch()
}

// Leave gives up the player's seat for good.
func (r *Room) Leave(id PlayerID) error {
	p := r.player(id)
	if p == nil {
		return ErrNotInRoom
	}
	r.remove(p)
	r.touch()
	return nil
}

// Do carries out a command the player sent while looking at stageID.
func (r *Room) Do(id PlayerID, stageID string, command Command) error {
	actor := r.player(id)
	if actor == nil {
		return ErrNotInRoom
	}
	if stageID != r.stageID {
		return ErrStageChanged
	}
	return command.apply(r, actor)
}

// Idle is how long the room has been without a connected player.
func (r *Room) Idle() time.Duration {
	if slices.ContainsFunc(r.players, func(p *player) bool { return p.connected }) {
		return 0
	}
	return r.now().Sub(r.lastActive)
}

// Abandoned reports whether nobody is left who could return to the room.
func (r *Room) Abandoned() bool {
	return !slices.ContainsFunc(r.players, func(p *player) bool { return !p.hasLeft() })
}

func (r *Room) touch() { r.lastActive = r.now() }

func (r *Room) enter(next stage) {
	r.stage = next
	r.stageID = rand.Text()
}

// player returns the seat of someone who has not left, or nil.
func (r *Room) player(id PlayerID) *player {
	return r.seated(func(p *player) bool { return p.id == id })
}

// playerNamed returns the seat of someone who has not left, or nil.
func (r *Room) playerNamed(name string) *player {
	return r.seated(func(p *player) bool { return p.isNamed(name) })
}

func (r *Room) seated(matches func(*player) bool) *player {
	for _, p := range r.players {
		if !p.hasLeft() && matches(p) {
			return p
		}
	}
	return nil
}

func (r *Room) living() []*player {
	return slices.DeleteFunc(slices.Clone(r.players), func(p *player) bool { return !p.alive })
}

func (r *Room) livingIDs() []PlayerID {
	ids := []PlayerID{}
	for _, p := range r.living() {
		ids = append(ids, p.id)
	}
	return ids
}

// transferHost prefers a connected player and otherwise keeps the room owned by
// anyone who can still return.
func (r *Room) transferHost() {
	next := r.seated(func(p *player) bool { return p.connected })
	if next == nil {
		next = r.seated(func(*player) bool { return true })
	}
	if next == nil {
		r.hostID = ""
		return
	}
	r.hostID = next.id
}

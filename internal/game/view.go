package game

import (
	"slices"
)

// View is everything one player may know. Later moves do not change it.
type View struct {
	Code     string
	HostID   PlayerID
	StageID  string
	Game     int
	Round    int
	Settings Settings
	Players  []PlayerView
	Self     SelfView
	Stage    StageView
	History  []HistoryEntry
}

// PlayerView is a player as others see them.
type PlayerView struct {
	ID        PlayerID
	Name      string
	Avatar    int
	Connected bool
	Alive     bool
	Ready     bool
	// Role is RoleHidden until the player is out or the game is over.
	Role Role
}

// SelfView is what only the viewer may see.
type SelfView struct {
	ID     PlayerID
	Secret Secret
}

// SecretKind tells what a player was privately given.
type SecretKind string

// Kinds of secret. A player holding a word is not told their role.
const (
	SecretNone     SecretKind = "none"
	SecretWord     SecretKind = "word"
	SecretWhiteGuy SecretKind = "whiteGuy"
)

// Secret is a player's private word or role. Word is set only for SecretWord.
type Secret struct {
	Kind SecretKind
	Word string
}

// HistoryEntry is one turn in the room's clue notebook, kept across games.
type HistoryEntry struct {
	ID       int
	Game     int
	Round    int
	PlayerID PlayerID
	Name     string
	Avatar   int
	// Text is empty when the host skipped the turn.
	Text    string
	Skipped bool
}

// StageView is the public part of a stage: one of the View types below.
type StageView interface{ Phase() Phase }

// LobbyView is a room waiting for the host to start.
type LobbyView struct{}

// RevealView is the moment players read their secrets.
type RevealView struct{}

// ClueView is one speaker's turn.
type ClueView struct{ SpeakerID PlayerID }

// VoteView is an open vote. It shows how many voted, never for whom.
type VoteView struct {
	Candidates []PlayerID
	// Runoff says the candidates tied in the vote before this one.
	Runoff    bool
	Cast      int
	SelfVoted bool
}

// ResultView is a counted vote after which the game goes on.
type ResultView struct{ Result VoteResult }

// GuessView is White Guy's last chance after Result eliminated them.
type GuessView struct{ Result VoteResult }

// FinishedView is the end of a game. LastVote is nil when a departure
// decided it before that round's vote was counted.
type FinishedView struct {
	Winner   Team
	Words    Words
	LastVote *VoteResult
}

// Phase returns PhaseLobby.
func (LobbyView) Phase() Phase { return PhaseLobby }

// Phase returns PhaseReveal.
func (RevealView) Phase() Phase { return PhaseReveal }

// Phase returns PhaseClue.
func (ClueView) Phase() Phase { return PhaseClue }

// Phase returns PhaseVote.
func (VoteView) Phase() Phase { return PhaseVote }

// Phase returns PhaseResult.
func (ResultView) Phase() Phase { return PhaseResult }

// Phase returns PhaseGuess.
func (GuessView) Phase() Phase { return PhaseGuess }

// Phase returns PhaseFinished.
func (FinishedView) Phase() Phase { return PhaseFinished }

// View returns the room as the given player may see it.
func (r *Room) View(id PlayerID) (View, error) {
	self := r.player(id)
	if self == nil {
		return View{}, ErrNotInRoom
	}
	view := View{
		Code:     r.code,
		HostID:   r.hostID,
		StageID:  r.stageID,
		Game:     r.game,
		Round:    r.round,
		Settings: r.settings,
		Players:  make([]PlayerView, 0, len(r.players)),
		Self:     SelfView{ID: id, Secret: r.secretOf(self)},
		Stage:    r.stage.viewFor(r, id),
		// Entries are only ever appended, so views can share them.
		History: slices.Clip(r.history),
	}
	for _, p := range r.players {
		view.Players = append(view.Players, r.publicView(p))
	}
	return view, nil
}

func (r *Room) publicView(p *player) PlayerView {
	view := PlayerView{
		ID:        p.id,
		Name:      p.name,
		Avatar:    p.avatar,
		Connected: p.connected,
		Alive:     p.alive,
	}
	if s, ok := r.stage.(*revealStage); ok {
		view.Ready = s.ready[p.id]
	}
	if _, finished := r.stage.(*finishedStage); finished || !p.alive {
		view.Role = p.role
	}
	return view
}

func (r *Room) secretOf(p *player) Secret {
	switch p.role {
	case RoleCivilian:
		return Secret{Kind: SecretWord, Word: r.words.Civilian}
	case RoleUndercover:
		return Secret{Kind: SecretWord, Word: r.words.Undercover}
	case RoleWhiteGuy:
		return Secret{Kind: SecretWhiteGuy}
	default:
		return Secret{Kind: SecretNone}
	}
}

func (*lobbyStage) viewFor(*Room, PlayerID) StageView  { return LobbyView{} }
func (*revealStage) viewFor(*Room, PlayerID) StageView { return RevealView{} }
func (s *clueStage) viewFor(*Room, PlayerID) StageView { return ClueView{SpeakerID: s.speaker()} }

func (s *voteStage) viewFor(_ *Room, viewer PlayerID) StageView {
	return VoteView{
		Candidates: slices.Clone(s.ballot.candidates),
		Runoff:     s.runoff,
		Cast:       len(s.ballot.votes),
		SelfVoted:  s.ballot.hasVoted(viewer),
	}
}

func (s *resultStage) viewFor(*Room, PlayerID) StageView { return ResultView{Result: s.result} }
func (s *guessStage) viewFor(*Room, PlayerID) StageView  { return GuessView{Result: s.result} }

func (s *finishedStage) viewFor(r *Room, _ PlayerID) StageView {
	return FinishedView{Winner: s.winner, Words: r.words, LastVote: s.lastVote}
}

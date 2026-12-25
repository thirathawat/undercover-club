package game

import (
	"slices"
	"strings"
)

const (
	maxClueLength = 80
	// historyStartLimit leaves room for one more game in a room's notebook.
	historyStartLimit = 1800
)

// Command is something a seated player asks the room to do.
type Command interface {
	apply(r *Room, actor *player) error
}

// UpdateSettings changes the next game. Host only.
type UpdateSettings struct{ Settings Settings }

// StartGame deals the roles and words. Host only.
type StartGame struct{}

// ConfirmSecret says the player has memorised their word or role.
type ConfirmSecret struct{}

// GiveClue is the speaker's turn.
type GiveClue struct{ Text string }

// SkipSpeaker passes over a disconnected speaker. Host only.
type SkipSpeaker struct{}

// CastVote accuses a candidate. A vote cannot be changed.
type CastVote struct{ Target PlayerID }

// CloseVote counts the votes without disconnected players. Host only.
type CloseVote struct{}

// GuessWord is White Guy's one answer after being voted out.
type GuessWord struct{ Text string }

// SkipGuess gives up on a disconnected White Guy. Host only.
type SkipGuess struct{}

// Continue moves on from a result to a runoff or the next round. Host only.
type Continue struct{}

// PlayAgain returns a finished room to its lobby. Host only.
type PlayAgain struct{}

// RemovePlayer takes a guest out of the lobby, or a disconnected one out of a
// running game. Host only.
type RemovePlayer struct{ Target PlayerID }

func (c UpdateSettings) apply(r *Room, actor *player) error {
	if _, err := hostStage[*lobbyStage](r, actor); err != nil {
		return err
	}
	if err := c.Settings.validate(); err != nil {
		return err
	}
	r.settings = c.Settings
	return nil
}

func (StartGame) apply(r *Room, actor *player) error {
	if _, err := hostStage[*lobbyStage](r, actor); err != nil {
		return err
	}
	if minimum := r.settings.minPlayers(); len(r.players) < minimum {
		return Error{Code: CodeNotEnoughPlayers, Limit: minimum}
	}
	if slices.ContainsFunc(r.players, func(p *player) bool { return !p.connected }) {
		return ErrPlayersDisconnected
	}
	if len(r.history) > historyStartLimit {
		return ErrHistoryFull
	}
	r.deal()
	return nil
}

func (ConfirmSecret) apply(r *Room, actor *player) error {
	s, err := currentStage[*revealStage](r)
	if err != nil {
		return err
	}
	s.ready[actor.id] = true
	r.beginRoundWhenReady(s)
	return nil
}

func (c GiveClue) apply(r *Room, actor *player) error {
	s, err := currentStage[*clueStage](r)
	if err != nil {
		return err
	}
	if s.speaker() != actor.id {
		return ErrNotSpeaker
	}
	text, err := cleanText(c.Text, maxClueLength)
	if err != nil {
		return err
	}
	r.finishTurn(s, HistoryEntry{Text: text})
	return nil
}

func (SkipSpeaker) apply(r *Room, actor *player) error {
	s, err := hostStage[*clueStage](r, actor)
	if err != nil {
		return err
	}
	if r.player(s.speaker()).connected {
		return ErrSpeakerConnected
	}
	r.finishTurn(s, HistoryEntry{Skipped: true})
	return nil
}

func (c CastVote) apply(r *Room, actor *player) error {
	s, err := currentStage[*voteStage](r)
	if err != nil {
		return err
	}
	if !actor.alive {
		return ErrEliminated
	}
	if err := s.ballot.cast(actor.id, c.Target); err != nil {
		return err
	}
	r.countVotesWhenComplete(s.ballot)
	return nil
}

func (CloseVote) apply(r *Room, actor *player) error {
	s, err := hostStage[*voteStage](r, actor)
	if err != nil {
		return err
	}
	if slices.ContainsFunc(r.living(), func(p *player) bool { return p.connected && !s.ballot.hasVoted(p.id) }) {
		return ErrVotesPending
	}
	if len(s.ballot.votes) == 0 {
		return ErrNoVotes
	}
	r.countVotes(s.ballot)
	return nil
}

func (c GuessWord) apply(r *Room, actor *player) error {
	s, err := currentStage[*guessStage](r)
	if err != nil {
		return err
	}
	if s.guesser() != actor.id {
		return ErrNotGuesser
	}
	text, err := cleanText(c.Text, maxClueLength)
	if err != nil {
		return err
	}
	result := s.result
	result.Guess = &Guess{Text: text, Correct: strings.EqualFold(text, r.words.Civilian)}
	if result.Guess.Correct {
		r.enter(&finishedStage{winner: TeamWhiteGuy, lastVote: &result})
		return nil
	}
	r.showResult(result)
	return nil
}

func (SkipGuess) apply(r *Room, actor *player) error {
	s, err := hostStage[*guessStage](r, actor)
	if err != nil {
		return err
	}
	if r.player(s.guesser()).connected {
		return ErrGuesserConnected
	}
	r.showResult(s.result)
	return nil
}

func (Continue) apply(r *Room, actor *player) error {
	s, err := hostStage[*resultStage](r, actor)
	if err != nil {
		return err
	}
	finalists := slices.DeleteFunc(slices.Clone(s.result.Tied), func(id PlayerID) bool {
		return r.player(id) == nil
	})
	if len(finalists) >= 2 {
		r.enter(&voteStage{ballot: newBallot(finalists), runoff: true})
		return nil
	}
	r.beginRound()
	return nil
}

func (PlayAgain) apply(r *Room, actor *player) error {
	if _, err := hostStage[*finishedStage](r, actor); err != nil {
		return err
	}
	r.players = slices.DeleteFunc(r.players, (*player).hasLeft)
	for _, p := range r.players {
		p.alive = true
		p.role = RoleHidden
	}
	r.words = Words{}
	r.round = 0
	r.enter(&lobbyStage{})
	return nil
}

func (c RemovePlayer) apply(r *Room, actor *player) error {
	if actor.id != r.hostID {
		return ErrHostOnly
	}
	target := r.player(c.Target)
	if target == nil {
		return ErrPlayerUnknown
	}
	if target == actor {
		return ErrSelfRemoval
	}
	if _, err := currentStage[*lobbyStage](r); err != nil && target.connected {
		return ErrPlayerConnected
	}
	r.remove(target)
	return nil
}

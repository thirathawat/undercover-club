package game

import "slices"

// Phase names a stage of the game.
type Phase string

// Phases in the order a game visits them. PhaseGuess happens only when White
// Guy is voted out.
const (
	PhaseLobby    Phase = "lobby"
	PhaseReveal   Phase = "reveal"
	PhaseClue     Phase = "clue"
	PhaseVote     Phase = "vote"
	PhaseResult   Phase = "result"
	PhaseGuess    Phase = "guess"
	PhaseFinished Phase = "finished"
)

// stage is where the game stands, holding only what that phase needs.
type stage interface {
	viewFor(r *Room, viewer PlayerID) StageView
}

type lobbyStage struct{}

// revealStage waits until every living player has seen their secret.
type revealStage struct{ ready map[PlayerID]bool }

// clueStage holds the players still to speak this round. It is never empty and
// holds nobody who left.
type clueStage struct{ queue []PlayerID }

type voteStage struct {
	ballot *ballot
	runoff bool
}

type resultStage struct{ result VoteResult }

// guessStage pauses the game after result eliminated White Guy. It ends when
// White Guy leaves.
type guessStage struct{ result VoteResult }

type finishedStage struct {
	winner Team
	// lastVote is nil when no vote of the last round was counted.
	lastVote *VoteResult
}

func (s *clueStage) speaker() PlayerID { return s.queue[0] }

// drop takes a player out of the queue and reports whether they were speaking.
func (s *clueStage) drop(id PlayerID) bool {
	wasSpeaking := s.speaker() == id
	s.queue = slices.DeleteFunc(s.queue, func(queued PlayerID) bool { return queued == id })
	return wasSpeaking
}

// guesser is White Guy, whose elimination opened this stage.
func (s *guessStage) guesser() PlayerID { return s.result.Eliminated.PlayerID }

// currentStage returns the room's stage when the game is in the phase of S.
func currentStage[S stage](r *Room) (S, error) {
	current, ok := r.stage.(S)
	if !ok {
		return current, ErrWrongPhase
	}
	return current, nil
}

// hostStage is currentStage for actions that only the host may take.
func hostStage[S stage](r *Room, actor *player) (S, error) {
	if actor.id != r.hostID {
		var none S
		return none, ErrHostOnly
	}
	return currentStage[S](r)
}

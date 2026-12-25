package game

import (
	"maps"
	"slices"
)

// Elimination is a player voted out, whose role becomes public.
type Elimination struct {
	PlayerID PlayerID
	Role     Role
}

// Guess is White Guy's single answer.
type Guess struct {
	Text    string
	Correct bool
}

// VoteResult is the outcome of one vote. It never changes once published.
type VoteResult struct {
	Counts map[PlayerID]int
	// Eliminated is nil after a tie; Tied then lists the leaders.
	Eliminated *Elimination
	Tied       []PlayerID
	// Guess is nil unless White Guy was eliminated and answered.
	Guess *Guess
}

// ballot collects one vote per living player. It holds nobody who left.
type ballot struct {
	candidates []PlayerID
	votes      map[PlayerID]PlayerID
}

func newBallot(candidates []PlayerID) *ballot {
	return &ballot{candidates: candidates, votes: map[PlayerID]PlayerID{}}
}

func (b *ballot) cast(voter, target PlayerID) error {
	if voter == target {
		return ErrSelfVote
	}
	if !slices.Contains(b.candidates, target) {
		return ErrVoteTarget
	}
	if b.hasVoted(voter) {
		return ErrAlreadyVoted
	}
	b.votes[voter] = target
	return nil
}

func (b *ballot) hasVoted(voter PlayerID) bool {
	_, voted := b.votes[voter]
	return voted
}

// drop forgets a player as a voter and as a candidate, and reports whether that
// changed the ballot.
func (b *ballot) drop(id PlayerID) bool {
	candidates, votes := len(b.candidates), len(b.votes)
	maps.DeleteFunc(b.votes, func(voter, target PlayerID) bool { return voter == id || target == id })
	b.candidates = slices.DeleteFunc(b.candidates, func(candidate PlayerID) bool { return candidate == id })
	return len(b.candidates) != candidates || len(b.votes) != votes
}

func (b *ballot) counts() map[PlayerID]int {
	counts := map[PlayerID]int{}
	for _, target := range b.votes {
		counts[target]++
	}
	return counts
}

// leaders returns the candidates sharing the highest count, in seat order.
func (b *ballot) leaders(counts map[PlayerID]int) []PlayerID {
	highest := slices.Max(slices.Collect(maps.Values(counts)))
	return slices.DeleteFunc(slices.Clone(b.candidates), func(id PlayerID) bool {
		return counts[id] != highest
	})
}

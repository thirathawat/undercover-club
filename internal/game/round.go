package game

import (
	"math/rand/v2"
	"slices"
)

// deal starts a game by giving everyone a role and choosing the words.
func (r *Room) deal() {
	r.words = drawWords(r.settings.Category)
	deck := slices.Clone(r.players)
	rand.Shuffle(len(deck), func(i, j int) { deck[i], deck[j] = deck[j], deck[i] })
	for index, p := range deck {
		switch {
		case index < r.settings.Undercovers:
			p.role = RoleUndercover
		case index < r.settings.Undercovers+r.settings.WhiteGuys:
			p.role = RoleWhiteGuy
		default:
			p.role = RoleCivilian
		}
	}
	r.game++
	r.round = 0
	r.enter(&revealStage{ready: map[PlayerID]bool{}})
}

func (r *Room) beginRoundWhenReady(s *revealStage) {
	if !slices.ContainsFunc(r.living(), func(p *player) bool { return !s.ready[p.id] }) {
		r.beginRound()
	}
}

// beginRound needs two living players; survivingWinner ends the game before
// fewer remain.
func (r *Room) beginRound() {
	r.round++
	queue := r.livingIDs()
	rand.Shuffle(len(queue), func(i, j int) { queue[i], queue[j] = queue[j], queue[i] })
	// White Guy has no word to hint at, so someone else opens the game.
	if r.round == 1 && r.player(queue[0]).role == RoleWhiteGuy {
		other := 1 + rand.IntN(len(queue)-1)
		queue[0], queue[other] = queue[other], queue[0]
	}
	r.enter(&clueStage{queue: queue})
}

// finishTurn records the speaker's turn and moves on.
func (r *Room) finishTurn(s *clueStage, entry HistoryEntry) {
	speaker := r.player(s.speaker())
	entry.ID = len(r.history) + 1
	entry.Game = r.game
	entry.Round = r.round
	entry.PlayerID = speaker.id
	entry.Name = speaker.name
	entry.Avatar = speaker.avatar
	r.history = append(r.history, entry)
	r.beginTurn(s.queue[1:])
}

func (r *Room) beginTurn(queue []PlayerID) {
	if len(queue) == 0 {
		r.enter(&voteStage{ballot: newBallot(r.livingIDs())})
		return
	}
	r.enter(&clueStage{queue: queue})
}

func (r *Room) countVotesWhenComplete(b *ballot) {
	if !slices.ContainsFunc(r.living(), func(p *player) bool { return !b.hasVoted(p.id) }) {
		r.countVotes(b)
	}
}

// countVotes needs at least one vote in the ballot.
func (r *Room) countVotes(b *ballot) {
	counts := b.counts()
	leaders := b.leaders(counts)
	if len(leaders) > 1 {
		r.enter(&resultStage{result: VoteResult{Counts: counts, Tied: leaders}})
		return
	}
	eliminated := r.player(leaders[0])
	eliminated.alive = false
	result := VoteResult{
		Counts:     counts,
		Eliminated: &Elimination{PlayerID: eliminated.id, Role: eliminated.role},
	}
	if eliminated.role == RoleWhiteGuy {
		r.enter(&guessStage{result: result})
		return
	}
	r.showResult(result)
}

// showResult announces a vote, or the end of the game when it decided the winner.
func (r *Room) showResult(result VoteResult) {
	if winner, won := survivingWinner(r.living()); won {
		r.enter(&finishedStage{winner: winner, lastVote: &result})
		return
	}
	r.enter(&resultStage{result: result})
}

// remove revokes a seat and repairs whatever the player was part of.
func (r *Room) remove(p *player) {
	p.credential = nil
	p.connected = false
	p.alive = false
	switch r.stage.(type) {
	case *lobbyStage, *finishedStage:
		r.players = slices.DeleteFunc(r.players, func(other *player) bool { return other == p })
	default:
		r.continueWithout(p)
	}
	if p.id == r.hostID {
		r.transferHost()
	}
}

func (r *Room) continueWithout(p *player) {
	// A pending guess decides the game before any survivors are counted.
	if s, guessing := r.stage.(*guessStage); guessing {
		if s.guesser() == p.id {
			r.showResult(s.result)
		}
		return
	}
	if winner, won := survivingWinner(r.living()); won {
		finished := &finishedStage{winner: winner}
		if s, ok := r.stage.(*resultStage); ok {
			finished.lastVote = &s.result
		}
		r.enter(finished)
		return
	}
	switch s := r.stage.(type) {
	case *revealStage:
		r.beginRoundWhenReady(s)
	case *clueStage:
		if s.drop(p.id) {
			r.beginTurn(s.queue)
		}
	case *voteStage:
		changed := s.ballot.drop(p.id)
		if len(s.ballot.candidates) < 2 {
			r.beginRound()
			return
		}
		if changed {
			r.enter(s)
		}
		r.countVotesWhenComplete(s.ballot)
	}
}

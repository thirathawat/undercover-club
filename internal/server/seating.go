package server

import (
	"crypto/rand"
	"fmt"
	"strings"
	"time"

	"github.com/thirathawat/undercover-club/internal/game"
	"github.com/thirathawat/undercover-club/internal/protocol"
)

const roomCodeLength = 6

var (
	errRoomNotFound  = game.Error{Code: "ROOM_NOT_FOUND"}
	errAlreadyInRoom = game.Error{Code: "ALREADY_IN_ROOM"}
	errServerFull    = game.Error{Code: "SERVER_FULL"}
)

func (s *Server) handle(p *peer, request protocol.Request) {
	s.mu.Lock()
	defer s.mu.Unlock()
	if err := s.carryOut(p, request); err != nil {
		p.send(protocol.NewRefusal(request.ID, err))
	}
}

func (s *Server) carryOut(p *peer, request protocol.Request) error {
	switch action := request.Action.(type) {
	case protocol.Leave:
		return s.leave(p, request.ID)
	case protocol.Play:
		return s.play(p, request.ID, action)
	default:
		return s.enter(p, request)
	}
}

func (s *Server) enter(p *peer, request protocol.Request) error {
	if p.seat != nil {
		return errAlreadyInRoom
	}
	room, session, err := s.takeSeat(request.Action)
	if err != nil {
		return err
	}
	s.replaceHolder(room, session.PlayerID)
	p.seat = &seat{room: room, playerID: session.PlayerID}
	p.send(protocol.NewSeatedReply(request.ID, room.Code(), session))
	s.publish(room)
	return nil
}

func (s *Server) takeSeat(action protocol.Action) (*game.Room, game.Session, error) {
	switch action := action.(type) {
	case protocol.Create:
		return s.createRoom(action.Player)
	case protocol.Join:
		return s.enterRoom(action.Code, func(room *game.Room) (game.Session, error) {
			return room.Join(action.Player)
		})
	case protocol.Resume:
		return s.enterRoom(action.Code, func(room *game.Room) (game.Session, error) {
			return room.Resume(action.Token)
		})
	case protocol.Recover:
		return s.enterRoom(action.Code, func(room *game.Room) (game.Session, error) {
			return room.Recover(action.Name, action.PIN)
		})
	default:
		return nil, game.Session{}, fmt.Errorf("no way to enter a room with %T", action)
	}
}

func (s *Server) createRoom(host game.NewPlayer) (*game.Room, game.Session, error) {
	if len(s.rooms) >= maxRooms {
		return nil, game.Session{}, errServerFull
	}
	room := game.NewRoom(s.unusedCode(), time.Now)
	session, err := room.Join(host)
	if err != nil {
		return nil, game.Session{}, err
	}
	s.rooms[room.Code()] = room
	return room, session, nil
}

func (s *Server) unusedCode() string {
	for {
		code := rand.Text()[:roomCodeLength]
		if _, used := s.rooms[code]; !used {
			return code
		}
	}
}

func (s *Server) enterRoom(
	code string, enter func(*game.Room) (game.Session, error),
) (*game.Room, game.Session, error) {
	room, found := s.rooms[strings.ToUpper(strings.TrimSpace(code))]
	if !found {
		return nil, game.Session{}, errRoomNotFound
	}
	session, err := enter(room)
	return room, session, err
}

// replaceHolder moves a seat away from the phone that held it before.
func (s *Server) replaceHolder(room *game.Room, playerID game.PlayerID) {
	for p := range s.peers {
		if p.seat != nil && p.seat.room == room && p.seat.playerID == playerID {
			p.seat = nil
			p.send(protocol.NewRemoved(protocol.RemovedReplaced))
		}
	}
}

func (s *Server) leave(p *peer, requestID string) error {
	if p.seat == nil {
		return game.ErrNotInRoom
	}
	room := p.seat.room
	if err := room.Leave(p.seat.playerID); err != nil {
		return err
	}
	p.seat = nil
	s.publish(room)
	p.send(protocol.NewReply(requestID))
	if room.Abandoned() {
		delete(s.rooms, room.Code())
	}
	return nil
}

// play replies after publishing, so the sender sees the new state first.
func (s *Server) play(p *peer, requestID string, action protocol.Play) error {
	if p.seat == nil {
		return game.ErrNotInRoom
	}
	if err := p.seat.room.Do(p.seat.playerID, action.StageID, action.Command); err != nil {
		return err
	}
	s.publish(p.seat.room)
	p.send(protocol.NewReply(requestID))
	return nil
}

// publish shows everyone in the room its current state. A phone whose player
// is no longer in the room was removed by the host.
func (s *Server) publish(room *game.Room) {
	for p := range s.peers {
		if p.seat == nil || p.seat.room != room {
			continue
		}
		view, err := room.View(p.seat.playerID)
		if err != nil {
			p.seat = nil
			p.send(protocol.NewRemoved(protocol.RemovedByHost))
			continue
		}
		p.send(protocol.NewState(view))
	}
}

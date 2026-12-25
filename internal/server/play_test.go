package server

import (
	"slices"
	"testing"
)

func TestPlayersFinishAGameTogether(t *testing.T) {
	for _, tc := range []struct {
		name      string
		players   int
		whiteGuys int
	}{
		{name: "three players", players: 3},
		{name: "five players with White Guy", players: 5, whiteGuys: 1},
	} {
		t.Run(tc.name, func(t *testing.T) {
			_, url := startServer(t)
			clients := seatPlayers(t, url, tc.players)
			host := clients[0]
			host.play("updateSettings", map[string]any{
				"settings": map[string]any{"category": "food", "undercovers": 1, "whiteGuys": tc.whiteGuys},
			})
			host.play("startGame", nil)
			for _, c := range clients {
				c.waitForPhase("reveal")
				c.play("confirmSecret", nil)
			}
			playClues(clients)

			whiteGuy := slices.IndexFunc(clients, func(c *client) bool { return c.room.Self.Secret.Kind == "whiteGuy" })
			if whiteGuy >= 0 {
				voteOut(clients, whiteGuy)
				clients[whiteGuy].waitForPhase("guess")
				clients[whiteGuy].play("guessWord", map[string]any{"text": "not a food"})
				host.waitForPhase("result")
				host.play("continue", nil)
				clients = slices.Delete(clients, whiteGuy, whiteGuy+1)
				playClues(clients)
			}
			voteOut(clients, undercoverAmong(clients))
			for _, c := range clients {
				c.waitForPhase("finished")
				if c.room.Stage.Winner != "civilian" {
					t.Errorf("winner = %q, want civilian", c.room.Stage.Winner)
				}
			}
		})
	}
}

func playClues(clients []*client) {
	for _, c := range clients {
		c.waitForPhase("clue")
	}
	for range clients {
		speakerID := clients[0].room.Stage.SpeakerID
		index := slices.IndexFunc(clients, func(c *client) bool { return c.room.Self.ID == speakerID })
		speaker := clients[index]
		speaker.waitFor("their turn", func(room *roomState) bool { return room.Stage.SpeakerID == speakerID })
		speaker.play("giveClue", map[string]any{"text": "clue"})
		clients[0].waitFor("the next turn", func(room *roomState) bool { return room.Stage.SpeakerID != speakerID })
	}
	for _, c := range clients {
		c.waitForPhase("vote")
	}
}

func voteOut(clients []*client, target int) {
	other := (target + 1) % len(clients)
	for index, c := range clients {
		choice := target
		if index == target {
			choice = other
		}
		c.play("castVote", map[string]any{"targetId": clients[choice].room.Self.ID})
	}
}

// undercoverAmong finds the player whose word differs from everyone else's.
func undercoverAmong(clients []*client) int {
	holders := map[string][]int{}
	for index, c := range clients {
		word := c.room.Self.Secret.Word
		holders[word] = append(holders[word], index)
	}
	for _, indexes := range holders {
		if len(indexes) == 1 {
			return indexes[0]
		}
	}
	return -1
}

func TestEntryRepliesFirstAndCommandsReplyLast(t *testing.T) {
	_, url := startServer(t)
	c := dial(t, url)
	entry := append(c.exchange("create", player("Mint")), c.read())
	if got := messageTypes(entry); !slices.Equal(got, []string{"reply", "state"}) {
		t.Errorf("messages after create = %v, want the reply and then the state", got)
	}
	command := c.exchange("updateSettings", map[string]any{
		"stageId":  c.room.StageID,
		"settings": map[string]any{"category": "food", "undercovers": 1, "whiteGuys": 0},
	})
	if got := messageTypes(command); !slices.Equal(got, []string{"state", "reply"}) {
		t.Errorf("messages after a command = %v, want the state and then the reply", got)
	}
}

func TestRoomsDoNotHearEachOther(t *testing.T) {
	_, url := startServer(t)
	busy, quiet := seatPlayers(t, url, 1)[0], seatPlayers(t, url, 1)[0]
	settings := map[string]any{"settings": map[string]any{"category": "food", "undercovers": 1, "whiteGuys": 0}}
	busy.play("updateSettings", settings)

	received := quiet.exchange("updateSettings", map[string]any{
		"stageId": quiet.room.StageID, "settings": settings["settings"],
	})
	if got := messageTypes(received); !slices.Equal(got, []string{"state", "reply"}) {
		t.Errorf("messages in the other room = %v, want only the answer to its own command", got)
	}
}

func messageTypes(messages []message) []string {
	types := make([]string, len(messages))
	for index, received := range messages {
		types[index] = received.Type
	}
	return types
}

package game

import (
	"errors"
	"slices"
	"testing"
)

func TestHostChoosesTheSettings(t *testing.T) {
	tb := newTable(t, 3)
	want := Settings{Category: CategoryFood, Undercovers: 2, WhiteGuys: 1}
	tb.must(tb.ids[0], UpdateSettings{Settings: want})
	if got := tb.view(1).Settings; got != want {
		t.Errorf("Settings = %+v, want %+v", got, want)
	}
}

func TestUpdateSettingsRejectsUnsupportedChoices(t *testing.T) {
	valid := Settings{Category: CategoryMix, Undercovers: 1}
	for _, tc := range []struct {
		name   string
		player int
		change func(*Settings)
		want   error
	}{
		{name: "guest", player: 1, change: func(*Settings) {}, want: ErrHostOnly},
		{name: "category", change: func(s *Settings) { s.Category = "animals" }, want: ErrCategoryUnknown},
		{name: "no Undercover", change: func(s *Settings) { s.Undercovers = 0 }, want: ErrUndercoverCount},
		{name: "four Undercovers", change: func(s *Settings) { s.Undercovers = 4 }, want: ErrUndercoverCount},
		{name: "negative White Guy", change: func(s *Settings) { s.WhiteGuys = -1 }, want: ErrWhiteGuyCount},
		{name: "two White Guys", change: func(s *Settings) { s.WhiteGuys = 2 }, want: ErrWhiteGuyCount},
	} {
		t.Run(tc.name, func(t *testing.T) {
			tb := newTable(t, 3)
			settings := valid
			tc.change(&settings)
			if err := tb.act(tb.ids[tc.player], UpdateSettings{Settings: settings}); !errors.Is(err, tc.want) {
				t.Errorf("UpdateSettings(%+v) error = %v, want %v", settings, err, tc.want)
			}
			if got := tb.view(0).Settings; got != valid {
				t.Errorf("Settings after a rejected change = %+v, want %+v", got, valid)
			}
		})
	}
}

func TestCiviliansMustOutnumberInfiltratorsAtTheStart(t *testing.T) {
	for _, tc := range []struct {
		players, undercovers, whiteGuys, minimum int
	}{
		{players: 2, undercovers: 1, minimum: 3},
		{players: 4, undercovers: 2, minimum: 5},
		{players: 6, undercovers: 3, minimum: 7},
		{players: 4, undercovers: 1, whiteGuys: 1, minimum: 5},
		{players: 8, undercovers: 3, whiteGuys: 1, minimum: 9},
	} {
		tb := newTable(t, tc.players)
		settings := Settings{Category: CategoryMix, Undercovers: tc.undercovers, WhiteGuys: tc.whiteGuys}
		tb.must(tb.ids[0], UpdateSettings{Settings: settings})
		want := Error{Code: CodeNotEnoughPlayers, Limit: tc.minimum}
		if err := tb.act(tb.ids[0], StartGame{}); !errors.Is(err, want) {
			t.Errorf("StartGame with %d players and %+v error = %v, want %v", tc.players, settings, err, want)
		}
		if _, err := tb.room.Join(NewPlayer{Name: "One more", PIN: testPIN}); err != nil {
			t.Fatal(err)
		}
		if err := tb.act(tb.ids[0], StartGame{}); err != nil {
			t.Errorf("StartGame with %d players and %+v error = %v, want nil", tc.minimum, settings, err)
		}
	}
}

func TestStartNeedsTheHostAndEveryoneConnected(t *testing.T) {
	tb := newTable(t, 3)
	if err := tb.act(tb.ids[1], StartGame{}); !errors.Is(err, ErrHostOnly) {
		t.Errorf("StartGame by a guest error = %v, want %v", err, ErrHostOnly)
	}
	tb.room.Disconnect(tb.ids[2])
	if err := tb.act(tb.ids[0], StartGame{}); !errors.Is(err, ErrPlayersDisconnected) {
		t.Errorf("StartGame with a missing player error = %v, want %v", err, ErrPlayersDisconnected)
	}
}

func TestStartStopsWhenTheNotebookIsNearlyFull(t *testing.T) {
	tb := newTable(t, 3)
	tb.room.history = make([]HistoryEntry, 1801)
	if err := tb.act(tb.ids[0], StartGame{}); !errors.Is(err, ErrHistoryFull) {
		t.Errorf("StartGame with a full notebook error = %v, want %v", err, ErrHistoryFull)
	}
	tb.room.history = make([]HistoryEntry, 1800)
	if err := tb.act(tb.ids[0], StartGame{}); err != nil {
		t.Errorf("StartGame at the limit error = %v, want nil", err)
	}
}

func TestStartDealsTheChosenRolesAndWords(t *testing.T) {
	tb := newTable(t, 9)
	tb.must(tb.ids[0], UpdateSettings{Settings: Settings{Category: CategoryFood, Undercovers: 3, WhiteGuys: 1}})
	tb.must(tb.ids[0], StartGame{})

	roles := map[Role]int{}
	for _, p := range tb.room.players {
		roles[p.role]++
	}
	if roles[RoleCivilian] != 5 || roles[RoleUndercover] != 3 || roles[RoleWhiteGuy] != 1 {
		t.Errorf("dealt roles = %v, want 5 civilians, 3 Undercovers and 1 White Guy", roles)
	}
	words := tb.room.words
	inFood := slices.ContainsFunc(wordPairs[CategoryFood], func(pair [2]string) bool {
		return pair == [2]string{words.Civilian, words.Undercover} ||
			pair == [2]string{words.Undercover, words.Civilian}
	})
	if !inFood {
		t.Errorf("dealt words = %+v, want a pair from the food pack", words)
	}
	if view := tb.view(0); view.Stage.Phase() != PhaseReveal || view.Game != 1 {
		t.Errorf("after the start = phase %q game %d, want the reveal of game 1", view.Stage.Phase(), view.Game)
	}
}

func TestClueRoundWaitsForEveryoneToSeeTheirSecret(t *testing.T) {
	tb := newGame(t, RoleCivilian, RoleCivilian, RoleUndercover)
	tb.must(tb.ids[0], ConfirmSecret{})
	tb.must(tb.ids[0], ConfirmSecret{})
	tb.must(tb.ids[1], ConfirmSecret{})
	view := tb.view(2)
	if view.Stage.Phase() != PhaseReveal || !view.Players[0].Ready || view.Players[2].Ready {
		t.Errorf("before the last player = phase %q players %+v, want the reveal waiting for Player 2", view.Stage.Phase(), view.Players)
	}
	tb.must(tb.ids[2], ConfirmSecret{})
	if view := tb.view(0); view.Stage.Phase() != PhaseClue || view.Round != 1 {
		t.Errorf("after the last player = phase %q round %d, want the clues of round 1", view.Stage.Phase(), view.Round)
	}
}

func TestCommandsMustMatchTheCurrentStage(t *testing.T) {
	tb := newTable(t, 3)
	oldStage := tb.room.stageID
	tb.must(tb.ids[0], StartGame{})
	if err := tb.room.Do(tb.ids[0], oldStage, StartGame{}); !errors.Is(err, ErrStageChanged) {
		t.Errorf("Do(old stage) error = %v, want %v", err, ErrStageChanged)
	}
	if err := tb.act("stranger", StartGame{}); !errors.Is(err, ErrNotInRoom) {
		t.Errorf("Do(stranger) error = %v, want %v", err, ErrNotInRoom)
	}
	for _, command := range []Command{
		UpdateSettings{Settings: Settings{Category: CategoryMix, Undercovers: 1}},
		StartGame{}, GiveClue{Text: "clue"}, SkipSpeaker{}, CastVote{Target: tb.ids[1]},
		CloseVote{}, GuessWord{Text: "word"}, SkipGuess{}, Continue{}, PlayAgain{},
	} {
		if err := tb.act(tb.ids[0], command); !errors.Is(err, ErrWrongPhase) {
			t.Errorf("%T during the reveal error = %v, want %v", command, err, ErrWrongPhase)
		}
	}
}

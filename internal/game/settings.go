package game

const (
	maxUndercovers = 3
	maxWhiteGuys   = 1
)

// Category names a pack of word pairs.
type Category string

// Categories a host can choose. CategoryMix draws from every pack.
const (
	CategoryMix    Category = "mix"
	CategoryFood   Category = "food"
	CategoryPlaces Category = "places"
	CategoryThings Category = "things"
)

// Settings are the host's choices for the next game.
type Settings struct {
	Category    Category
	Undercovers int
	WhiteGuys   int
}

func (s Settings) validate() error {
	if _, known := wordPairs[s.Category]; !known && s.Category != CategoryMix {
		return ErrCategoryUnknown
	}
	if s.Undercovers < 1 || s.Undercovers > maxUndercovers {
		return ErrUndercoverCount
	}
	if s.WhiteGuys < 0 || s.WhiteGuys > maxWhiteGuys {
		return ErrWhiteGuyCount
	}
	return nil
}

// minPlayers is the smallest room in which civilians outnumber everyone else.
func (s Settings) minPlayers() int {
	return 2*(s.Undercovers+s.WhiteGuys) + 1
}

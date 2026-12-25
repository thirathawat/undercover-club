package game

// Team is a side that can win a game.
type Team string

// Teams that can win. TeamInfiltrators is Undercover and White Guy together.
const (
	TeamCivilian     Team = "civilian"
	TeamUndercover   Team = "undercover"
	TeamWhiteGuy     Team = "whiteGuy"
	TeamInfiltrators Team = "infiltrators"
)

// survivingWinner returns the team that has won among living players, if any.
func survivingWinner(living []*player) (Team, bool) {
	count := map[Role]int{}
	for _, p := range living {
		count[p.role]++
	}
	undercovers, whiteGuys := count[RoleUndercover], count[RoleWhiteGuy]
	infiltrators := undercovers + whiteGuys
	switch {
	case infiltrators == 0:
		return TeamCivilian, true
	case infiltrators < count[RoleCivilian]:
		return "", false
	case whiteGuys == 0:
		return TeamUndercover, true
	case undercovers == 0:
		return TeamWhiteGuy, true
	default:
		return TeamInfiltrators, true
	}
}

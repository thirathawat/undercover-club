package game

import "fmt"

// Code identifies a broken rule so a client can explain it in its own language.
type Code string

// Codes whose errors carry a Limit.
const (
	CodeTextLength       Code = "TEXT_LENGTH"
	CodeNotEnoughPlayers Code = "NOT_ENOUGH_PLAYERS"
)

// Error is a request the rules refuse. Errors with equal fields are the same error.
type Error struct {
	Code Code
	// Limit is the longest text of CodeTextLength, or the fewest players of
	// CodeNotEnoughPlayers. Other codes leave it at zero.
	Limit int
}

func (e Error) Error() string {
	if e.Limit > 0 {
		return fmt.Sprintf("%s (limit %d)", e.Code, e.Limit)
	}
	return string(e.Code)
}

// Rules a request can break.
var (
	ErrTextUnsupported = Error{Code: "TEXT_UNSUPPORTED"}
	ErrAvatarUnknown   = Error{Code: "AVATAR_UNKNOWN"}
	ErrPINFormat       = Error{Code: "PIN_FORMAT"}
	ErrNameTaken       = Error{Code: "NAME_TAKEN"}
	ErrGameStarted     = Error{Code: "GAME_STARTED"}

	ErrNotInRoom        = Error{Code: "NOT_IN_ROOM"}
	ErrSessionExpired   = Error{Code: "SESSION_EXPIRED"}
	ErrRecoveryRejected = Error{Code: "RECOVERY_REJECTED"}
	ErrRecoveryPaused   = Error{Code: "RECOVERY_PAUSED"}

	ErrHostOnly     = Error{Code: "HOST_ONLY"}
	ErrWrongPhase   = Error{Code: "WRONG_PHASE"}
	ErrStageChanged = Error{Code: "STAGE_CHANGED"}

	ErrCategoryUnknown     = Error{Code: "CATEGORY_UNKNOWN"}
	ErrUndercoverCount     = Error{Code: "UNDERCOVER_COUNT"}
	ErrWhiteGuyCount       = Error{Code: "WHITE_GUY_COUNT"}
	ErrPlayersDisconnected = Error{Code: "PLAYERS_DISCONNECTED"}
	ErrHistoryFull         = Error{Code: "HISTORY_FULL"}

	ErrNotSpeaker       = Error{Code: "NOT_SPEAKER"}
	ErrSpeakerConnected = Error{Code: "SPEAKER_CONNECTED"}

	ErrEliminated   = Error{Code: "ELIMINATED"}
	ErrSelfVote     = Error{Code: "SELF_VOTE"}
	ErrVoteTarget   = Error{Code: "VOTE_TARGET"}
	ErrAlreadyVoted = Error{Code: "ALREADY_VOTED"}
	ErrVotesPending = Error{Code: "VOTES_PENDING"}
	ErrNoVotes      = Error{Code: "NO_VOTES"}

	ErrNotGuesser       = Error{Code: "NOT_GUESSER"}
	ErrGuesserConnected = Error{Code: "GUESSER_CONNECTED"}

	ErrPlayerUnknown   = Error{Code: "PLAYER_UNKNOWN"}
	ErrSelfRemoval     = Error{Code: "SELF_REMOVAL"}
	ErrPlayerConnected = Error{Code: "PLAYER_CONNECTED"}
)

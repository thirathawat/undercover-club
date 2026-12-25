import * as v from 'valibot';

/** Every reason the server can refuse a request. */
export enum RefusalCode {
  TextLength = 'TEXT_LENGTH',
  TextUnsupported = 'TEXT_UNSUPPORTED',
  AvatarUnknown = 'AVATAR_UNKNOWN',
  PinFormat = 'PIN_FORMAT',
  NameTaken = 'NAME_TAKEN',
  GameStarted = 'GAME_STARTED',
  NotInRoom = 'NOT_IN_ROOM',
  SessionExpired = 'SESSION_EXPIRED',
  RecoveryRejected = 'RECOVERY_REJECTED',
  RecoveryPaused = 'RECOVERY_PAUSED',
  HostOnly = 'HOST_ONLY',
  WrongPhase = 'WRONG_PHASE',
  StageChanged = 'STAGE_CHANGED',
  NotEnoughPlayers = 'NOT_ENOUGH_PLAYERS',
  CategoryUnknown = 'CATEGORY_UNKNOWN',
  UndercoverCount = 'UNDERCOVER_COUNT',
  WhiteGuyCount = 'WHITE_GUY_COUNT',
  PlayersDisconnected = 'PLAYERS_DISCONNECTED',
  HistoryFull = 'HISTORY_FULL',
  NotSpeaker = 'NOT_SPEAKER',
  SpeakerConnected = 'SPEAKER_CONNECTED',
  Eliminated = 'ELIMINATED',
  SelfVote = 'SELF_VOTE',
  VoteTarget = 'VOTE_TARGET',
  AlreadyVoted = 'ALREADY_VOTED',
  VotesPending = 'VOTES_PENDING',
  NoVotes = 'NO_VOTES',
  NotGuesser = 'NOT_GUESSER',
  GuesserConnected = 'GUESSER_CONNECTED',
  PlayerUnknown = 'PLAYER_UNKNOWN',
  SelfRemoval = 'SELF_REMOVAL',
  PlayerConnected = 'PLAYER_CONNECTED',
  RequestInvalid = 'REQUEST_INVALID',
  TooManyRequests = 'TOO_MANY_REQUESTS',
  RoomNotFound = 'ROOM_NOT_FOUND',
  AlreadyInRoom = 'ALREADY_IN_ROOM',
  ServerFull = 'SERVER_FULL',
  Unexpected = 'UNEXPECTED',
}

/** Trouble this app notices without a refusal. */
export enum LocalProblemCode {
  Offline = 'OFFLINE',
  ConnectionDropped = 'CONNECTION_DROPPED',
  RequestTimedOut = 'REQUEST_TIMED_OUT',
  MessageUnreadable = 'MESSAGE_UNREADABLE',
  SeatNotSaved = 'SEAT_NOT_SAVED',
  RemovedByHost = 'REMOVED_BY_HOST',
  SeatReplaced = 'SEAT_REPLACED',
}

/** Requests a player can send. */
export enum RequestType {
  Create = 'create',
  Join = 'join',
  /** Takes a seat back with the name and PIN. */
  Recover = 'recover',
  /** Takes a seat back with the token saved in this tab. */
  Resume = 'resume',
  Leave = 'leave',
  UpdateSettings = 'updateSettings',
  StartGame = 'startGame',
  ConfirmSecret = 'confirmSecret',
  GiveClue = 'giveClue',
  SkipSpeaker = 'skipSpeaker',
  CastVote = 'castVote',
  CloseVote = 'closeVote',
  GuessWord = 'guessWord',
  SkipGuess = 'skipGuess',
  Continue = 'continue',
  PlayAgain = 'playAgain',
  RemovePlayer = 'removePlayer',
}

/** Messages the server can send. */
export enum MessageType {
  Reply = 'reply',
  State = 'state',
  Removed = 'removed',
}

/** Why the server took a seat away. */
export enum RemovalReason {
  ByHost = 'byHost',
  /** The same player came back somewhere else. */
  Replaced = 'replaced',
}

/** Where this player is. */
export enum PlaceKind {
  /** Outside any room. */
  Door = 'door',
  /** On the way back to a saved seat. */
  Returning = 'returning',
  Room = 'room',
}

/** Side a player is on. */
export enum Role {
  Civilian = 'civilian',
  Undercover = 'undercover',
  WhiteGuy = 'whiteGuy',
}

/** Side that won a game. */
export enum Winner {
  Civilian = 'civilian',
  Undercover = 'undercover',
  WhiteGuy = 'whiteGuy',
  /** Undercover and White Guy together. */
  Infiltrators = 'infiltrators',
}

/** Word packs. */
export enum Category {
  Mix = 'mix',
  Food = 'food',
  Places = 'places',
  Things = 'things',
}

/** What a player was dealt. */
export enum SecretKind {
  None = 'none',
  Word = 'word',
  WhiteGuy = 'whiteGuy',
}

/** Steps of a game, in playing order. */
export enum Phase {
  Lobby = 'lobby',
  Reveal = 'reveal',
  Clue = 'clue',
  Vote = 'vote',
  Result = 'result',
  /** An eliminated White Guy guesses the word. */
  Guess = 'guess',
  Finished = 'finished',
}

const COUNT_SCHEMA = v.pipe(v.number(), v.integer(), v.minValue(0));
const ROLE_SCHEMA = v.enum(Role);

export const SETTINGS_SCHEMA = v.object({
  category: v.enum(Category),
  undercovers: COUNT_SCHEMA,
  whiteGuys: COUNT_SCHEMA,
});

export const PLAYER_SCHEMA = v.object({
  id: v.string(),
  name: v.string(),
  avatar: COUNT_SCHEMA,
  connected: v.boolean(),
  alive: v.boolean(),
  ready: v.boolean(),
  role: v.optional(ROLE_SCHEMA),
});

export const SECRET_SCHEMA = v.variant('kind', [
  v.object({ kind: v.literal(SecretKind.None) }),
  v.object({ kind: v.literal(SecretKind.Word), word: v.string() }),
  v.object({ kind: v.literal(SecretKind.WhiteGuy) }),
]);

export const VOTE_RESULT_SCHEMA = v.object({
  counts: v.record(v.string(), COUNT_SCHEMA),
  eliminated: v.nullable(v.object({ playerId: v.string(), role: ROLE_SCHEMA })),
  guess: v.nullable(v.object({ text: v.string(), correct: v.boolean() })),
});

export const STAGE_SCHEMA = v.variant('phase', [
  v.object({ phase: v.literal(Phase.Lobby) }),
  v.object({ phase: v.literal(Phase.Reveal) }),
  v.object({ phase: v.literal(Phase.Clue), speakerId: v.string() }),
  v.object({
    phase: v.literal(Phase.Vote),
    candidates: v.array(v.string()),
    runoff: v.boolean(),
    cast: COUNT_SCHEMA,
    selfVoted: v.boolean(),
  }),
  v.object({ phase: v.literal(Phase.Result), result: VOTE_RESULT_SCHEMA }),
  v.object({ phase: v.literal(Phase.Guess), result: VOTE_RESULT_SCHEMA }),
  v.object({
    phase: v.literal(Phase.Finished),
    winner: v.enum(Winner),
    words: v.object({ civilian: v.string(), undercover: v.string() }),
    lastVote: v.nullable(VOTE_RESULT_SCHEMA),
  }),
]);

export const HISTORY_ENTRY_SCHEMA = v.object({
  id: COUNT_SCHEMA,
  game: COUNT_SCHEMA,
  round: COUNT_SCHEMA,
  playerId: v.string(),
  name: v.string(),
  avatar: COUNT_SCHEMA,
  text: v.string(),
  skipped: v.boolean(),
});

export const ROOM_SCHEMA = v.pipe(
  v.object({
    code: v.string(),
    hostId: v.string(),
    stageId: v.string(),
    game: COUNT_SCHEMA,
    round: COUNT_SCHEMA,
    settings: SETTINGS_SCHEMA,
    players: v.array(PLAYER_SCHEMA),
    self: v.object({ id: v.string(), secret: SECRET_SCHEMA }),
    stage: STAGE_SCHEMA,
    history: v.array(HISTORY_ENTRY_SCHEMA),
  }),
  v.check(
    ({ players, self }): boolean => players.some(({ id }) => id === self.id),
    'the viewer has no seat',
  ),
);

export const SESSION_SCHEMA = v.object({
  code: v.string(),
  playerId: v.string(),
  token: v.string(),
});

const REFUSAL_SCHEMA = v.object({
  code: v.fallback(v.enum(RefusalCode), RefusalCode.Unexpected),
  limit: v.optional(COUNT_SCHEMA),
});

export const SERVER_MESSAGE_SCHEMA = v.variant('type', [
  v.variant('ok', [
    v.object({
      type: v.literal(MessageType.Reply),
      id: v.string(),
      ok: v.literal(true),
      session: v.optional(SESSION_SCHEMA),
    }),
    v.object({
      type: v.literal(MessageType.Reply),
      id: v.string(),
      ok: v.literal(false),
      error: REFUSAL_SCHEMA,
    }),
  ]),
  v.object({ type: v.literal(MessageType.State), room: ROOM_SCHEMA }),
  v.object({
    type: v.literal(MessageType.Removed),
    reason: v.enum(RemovalReason),
  }),
]);

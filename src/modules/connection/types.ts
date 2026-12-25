import type { InferOutput } from 'valibot';
import type {
  HISTORY_ENTRY_SCHEMA,
  LocalProblemCode,
  MessageType,
  Phase,
  PlaceKind,
  PLAYER_SCHEMA,
  RefusalCode,
  RequestType,
  ROOM_SCHEMA,
  SECRET_SCHEMA,
  SERVER_MESSAGE_SCHEMA,
  SESSION_SCHEMA,
  SETTINGS_SCHEMA,
  STAGE_SCHEMA,
  VOTE_RESULT_SCHEMA,
} from './constants';

/** Choices the host makes before a game. */
export type Settings = InferOutput<typeof SETTINGS_SCHEMA>;

/** A seat in the room and what everyone may know about it. */
export type Player = InferOutput<typeof PLAYER_SCHEMA>;

/** What the viewer was dealt. */
export type Secret = InferOutput<typeof SECRET_SCHEMA>;

/** Outcome of one vote, with the White Guy's guess if there was one. */
export type VoteResult = InferOutput<typeof VOTE_RESULT_SCHEMA>;

/** The current step of the game and the facts that belong to it. */
export type Stage = InferOutput<typeof STAGE_SCHEMA>;

/** The stage of one phase. */
export type StageOf<StagePhase extends Phase> = Extract<
  Stage,
  { phase: StagePhase }
>;

/** One clue, or a skipped turn. */
export type HistoryEntry = InferOutput<typeof HISTORY_ENTRY_SCHEMA>;

/** Everything one player may see of a room. */
export type Room = InferOutput<typeof ROOM_SCHEMA>;

/** Proof that this tab holds a seat. */
export type Session = InferOutput<typeof SESSION_SCHEMA>;

/** Any message from the server. */
export type ServerMessage = InferOutput<typeof SERVER_MESSAGE_SCHEMA>;

/** The server's answer to one request. */
export type ServerReply = Extract<ServerMessage, { type: MessageType.Reply }>;

/** Something that went wrong, to be explained to the player. */
export interface Problem {
  code: RefusalCode | LocalProblemCode;
  /** The number the broken rule allows, for rules that have one. */
  limit?: number;
}

/** A fixed text, or one that names the limit. */
export type ProblemText = string | ((limit: number) => string);

/** A way into a room, sent without being seated. */
export type EntryRequest =
  | { type: RequestType.Create; name: string; avatar: number; pin: string }
  | {
      type: RequestType.Join;
      code: string;
      name: string;
      avatar: number;
      pin: string;
    }
  | { type: RequestType.Recover; code: string; name: string; pin: string };

/** Something a seated player does on the current stage. */
export type StageCommand =
  | { type: RequestType.UpdateSettings; settings: Settings }
  | { type: RequestType.StartGame }
  | { type: RequestType.ConfirmSecret }
  | { type: RequestType.GiveClue; text: string }
  | { type: RequestType.SkipSpeaker }
  | { type: RequestType.CastVote; targetId: string }
  | { type: RequestType.CloseVote }
  | { type: RequestType.GuessWord; text: string }
  | { type: RequestType.SkipGuess }
  | { type: RequestType.Continue }
  | { type: RequestType.PlayAgain }
  | { type: RequestType.RemovePlayer; targetId: string };

/** A command with the stage it was meant for, so a late one is refused. */
export type StageRequest = StageCommand & { stageId: string };

/** Any request to the server. */
export type GameRequest =
  | EntryRequest
  | StageRequest
  | { type: RequestType.Resume; code: string; token: string }
  | { type: RequestType.Leave };

/** Where this player is, and whether the server can hear them. */
export type Place =
  | { at: PlaceKind.Door; isOnline: boolean }
  | { at: PlaceKind.Returning; isOnline: false }
  | { at: PlaceKind.Room; isOnline: boolean; room: Room };

/** What the screens show. */
export interface GameState {
  place: Place;
  /** A request is waiting for its outcome. */
  isBusy: boolean;
  problem?: Problem;
}

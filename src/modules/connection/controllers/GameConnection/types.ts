import type { LocalProblemCode } from 'modules/connection/constants';
import type {
  GameRequest,
  Problem,
  ServerReply,
} from 'modules/connection/types';

/** The request the server has not settled yet. */
export interface PendingRequest {
  id: string;
  request: GameRequest;
  /** Gives up on the answer. */
  timer: ReturnType<typeof setTimeout>;
  /** Tells the sender whether the request was carried out. */
  resolve: (hasSucceeded: boolean) => void;
}

/** Input of `reconnect()`. */
export interface ReconnectParams {
  /** The socket that failed; a socket already given up is ignored. */
  socket: WebSocket;
  code:
    | LocalProblemCode.ConnectionDropped
    | LocalProblemCode.RequestTimedOut
    | LocalProblemCode.MessageUnreadable;
}

/** Input of `receiveReply()`. */
export interface ReceiveReplyParams {
  reply: ServerReply;
  request: GameRequest;
}

/** Input of `receiveRefusal()`. */
export interface ReceiveRefusalParams {
  problem: Problem;
  request: GameRequest;
}

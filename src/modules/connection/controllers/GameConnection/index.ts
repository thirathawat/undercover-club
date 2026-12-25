import {
  LocalProblemCode,
  MessageType,
  PlaceKind,
  RefusalCode,
  RequestType,
} from 'modules/connection/constants';
import type {
  GameRequest,
  GameState,
  Place,
  Problem,
  Room,
  ServerMessage,
  Session,
} from 'modules/connection/types';
import clearRoomAddress from './utils/clearRoomAddress';
import decodeServerMessage from './utils/decodeServerMessage';
import forgetSeat from './utils/forgetSeat';
import recallSeat from './utils/recallSeat';
import rememberSeat from './utils/rememberSeat';
import {
  ANSWER_TIMEOUT_MS,
  FIRST_RETRY_DELAY_MS,
  LONGEST_RETRY_DELAY_MS,
  OUTAGE_PROBLEM_CODES,
  RETRY_BACKOFF_BASE,
} from './constants';
import { REMOVAL_PROBLEM_CODE_MAPPER } from './mappers';
import type {
  PendingRequest,
  ReceiveRefusalParams,
  ReceiveReplyParams,
  ReconnectParams,
} from './types';

/**
 * Keeps one player connected to the server. It reconnects by itself, returns to
 * the saved seat and runs one request at a time.
 *
 * It lives as long as the page. Create one and share it through
 * `GameConnectionContext`.
 *
 * @example
 * ```ts
 * const connection = new GameConnection('wss://example.com/ws')
 * connection.start()
 * ```
 */
export default class GameConnection {
  private readonly url: string;
  private readonly listeners = new Set<() => void>();
  private state: GameState = {
    place: { at: PlaceKind.Door, isOnline: false },
    isBusy: false,
  };
  private session?: Session;
  private socket?: WebSocket;
  private pending?: PendingRequest;
  private requestCount = 0;
  private failedAttempts = 0;

  /**
   * Prepares a connection without opening it.
   *
   * @param url - WebSocket address of the server
   */
  constructor(url: string) {
    this.url = url;
  }

  /** Opens the connection and asks for the saved seat, if there is one. */
  start(): void {
    this.session = recallSeat();
    if (this.session) {
      this.update({ place: { at: PlaceKind.Returning, isOnline: false } });
    }
    this.connect();
  }

  /** Reads the latest state, the same object until something changes. */
  getState = (): GameState => this.state;

  /**
   * Calls the listener after every change.
   *
   * @param listener - Called without arguments; read `getState()` in it
   * @returns A function that stops the calls
   */
  subscribe = (listener: () => void): (() => void) => {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  };

  /** Clears the problem the player has read. */
  dismissProblem = (): void => this.update({ problem: undefined });

  /**
   * Sends a request, unless another one is running or the server is out of
   * reach. A failure is put in the state as a problem.
   *
   * @param request - What the player wants to do
   * @returns Whether the server carried the request out; it never rejects
   */
  send = async (request: GameRequest): Promise<boolean> => {
    const { place, isBusy } = this.state;
    if (isBusy) {
      return false;
    }
    if (!place.isOnline) {
      this.update({ problem: { code: LocalProblemCode.Offline } });
      return false;
    }
    this.update({ isBusy: true, problem: undefined });
    return this.request(request);
  };

  /** Changes the state and tells the screens. */
  private update(change: Partial<GameState>): void {
    this.state = { ...this.state, ...change };
    this.listeners.forEach((listener): void => listener());
  }

  /** Opens a new socket to the server and listens to it. */
  private connect = (): void => {
    const socket = new WebSocket(this.url);
    this.socket = socket;
    /** Starts talking once the server can hear the player. */
    const handleOpen = (): void => this.greet();
    /** Brings the player back after the line drops. */
    const handleClose = (): void =>
      this.reconnect({ socket, code: LocalProblemCode.ConnectionDropped });
    /** Applies what the server says, unless this socket was given up. */
    const handleMessage = (event: MessageEvent<string>): void => {
      if (this.socket !== socket) {
        return;
      }
      const message = decodeServerMessage(event.data);
      if (message) {
        this.receive(message);
      } else {
        this.reconnect({ socket, code: LocalProblemCode.MessageUnreadable });
      }
    };
    socket.onopen = handleOpen;
    socket.onclose = handleClose;
    socket.onmessage = handleMessage;
  };

  /** Asks for the saved seat, or shows the player the door. */
  private greet(): void {
    if (this.session) {
      const { code, token } = this.session;
      void this.request({ type: RequestType.Resume, code, token });
      return;
    }
    this.arrive({ at: PlaceKind.Door, isOnline: true });
  }

  /** Gives up a failed socket and tries again after a growing wait. */
  private reconnect({ socket, code }: ReconnectParams): void {
    if (this.socket !== socket) {
      return;
    }
    this.socket = undefined;
    socket.close();
    const { place, isBusy } = this.state;
    // NOTE: The player did not ask to resume, so its failure is not theirs to read.
    const isResuming = this.pending?.request.type === RequestType.Resume;
    const shouldReport =
      isBusy || (!isResuming && code !== LocalProblemCode.ConnectionDropped);
    this.update({
      place: { ...place, isOnline: false },
      ...(shouldReport && { problem: { code } }),
    });
    this.settle(false);
    const delay = Math.min(
      FIRST_RETRY_DELAY_MS * RETRY_BACKOFF_BASE ** this.failedAttempts,
      LONGEST_RETRY_DELAY_MS,
    );
    this.failedAttempts += 1;
    setTimeout(this.connect, delay);
  }

  /** Sends the request and waits a limited time for its answer. */
  private request(request: GameRequest): Promise<boolean> {
    const { socket } = this;
    if (!socket) {
      return Promise.resolve(false);
    }
    this.requestCount += 1;
    const id = String(this.requestCount);
    return new Promise((resolve): void => {
      /** Gives up on the server and connects again. */
      const handleTimeout = (): void =>
        this.reconnect({ socket, code: LocalProblemCode.RequestTimedOut });
      const timer = setTimeout(handleTimeout, ANSWER_TIMEOUT_MS);
      this.pending = { id, request, timer, resolve };
      socket.send(JSON.stringify({ id, ...request }));
    });
  }

  /** Tells the sender how the request ended and frees the screens. */
  private settle(hasSucceeded: boolean): void {
    const { pending } = this;
    this.pending = undefined;
    if (this.state.isBusy) {
      this.update({ isBusy: false });
    }
    if (pending) {
      clearTimeout(pending.timer);
      pending.resolve(hasSucceeded);
    }
  }

  /** Acts on one message from the server. */
  private receive(message: ServerMessage): void {
    switch (message.type) {
      case MessageType.Reply:
        if (message.id === this.pending?.id) {
          const { request } = this.pending;
          this.receiveReply({ reply: message, request });
        }
        break;
      case MessageType.State:
        this.receiveRoom(message.room);
        break;
      case MessageType.Removed:
        clearRoomAddress();
        this.returnToDoor({
          code: REMOVAL_PROBLEM_CODE_MAPPER[message.reason],
        });
        this.settle(false);
        break;
    }
  }

  /** Finishes the request the server answered. */
  private receiveReply({ reply, request }: ReceiveReplyParams): void {
    if (!reply.ok) {
      this.receiveRefusal({ problem: reply.error, request });
      return;
    }
    if (reply.session) {
      // NOTE: The request succeeds once the room itself arrives.
      this.takeSeat(reply.session);
      return;
    }
    if (request.type === RequestType.Leave) {
      clearRoomAddress();
      this.returnToDoor();
    }
    this.settle(true);
  }

  /** Explains a refusal, or recovers when the saved seat was refused. */
  private receiveRefusal({ problem, request }: ReceiveRefusalParams): void {
    if (request.type !== RequestType.Resume) {
      this.update({ problem });
    } else if (
      problem.code === RefusalCode.SessionExpired ||
      problem.code === RefusalCode.RoomNotFound
    ) {
      // NOTE: The address may hold an invitation to another room, so it stays.
      this.returnToDoor(problem);
    } else {
      this.socket?.close();
      return;
    }
    this.settle(false);
  }

  /** Keeps the seat so that a reload brings the player back. */
  private takeSeat(session: Session): void {
    this.session = session;
    if (!rememberSeat(session)) {
      this.update({ problem: { code: LocalProblemCode.SeatNotSaved } });
    }
  }

  /** Shows the player the latest room. */
  private receiveRoom(room: Room): void {
    this.arrive({ at: PlaceKind.Room, isOnline: true, room });
    switch (this.pending?.request.type) {
      case RequestType.Create:
      case RequestType.Join:
      case RequestType.Recover:
      case RequestType.Resume:
        this.settle(true);
        break;
    }
  }

  /** Shows an online place and drops a problem that only the outage caused. */
  private arrive(place: Place): void {
    this.failedAttempts = 0;
    const { problem } = this.state;
    const isOver = problem && OUTAGE_PROBLEM_CODES.has(problem.code);
    this.update({ place, problem: isOver ? undefined : problem });
  }

  /** Forgets the seat and puts the player outside, saying why if known. */
  private returnToDoor(problem?: Problem): void {
    this.session = undefined;
    this.failedAttempts = 0;
    forgetSeat();
    this.update({ place: { at: PlaceKind.Door, isOnline: true }, problem });
  }
}

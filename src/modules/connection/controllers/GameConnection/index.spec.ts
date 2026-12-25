import { readdirSync, readFileSync } from 'node:fs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Category, RequestType } from 'modules/connection/constants';
import type { GameRequest, Room, Session } from 'modules/connection/types';

// NOTE: decodeServerMessage stays real on purpose: the Go server's golden files are fed through it, because that contract is the point.
describe('GameConnection', async () => {
  const MOCK_URL = 'ws://localhost/ws';
  const MOCK_SAMPLES = 'internal/protocol/testdata';
  const MOCK_SESSION = { code: 'ABC234', playerId: 'p1', token: 'secret' };
  const MOCK_CREATE: GameRequest = {
    type: RequestType.Create,
    name: 'Mint',
    avatar: 0,
    pin: '012345',
  };
  const MOCK_START: GameRequest = {
    type: RequestType.StartGame,
    stageId: 's1',
  };

  const readMessage = (name: string): string =>
    readFileSync(`${MOCK_SAMPLES}/messages/${name}.json`, 'utf8');
  const MOCK_LOBBY: { room: Room } = JSON.parse(readMessage('state-lobby'));
  const MOCK_ROOM_MESSAGES = readdirSync(`${MOCK_SAMPLES}/messages`)
    .filter((file) => file.startsWith('state-'))
    .map((file) => file.replace('.json', ''));
  const MOCK_PLAYER = { name: 'Mint', avatar: 0, pin: '012345' };
  const MOCK_SEAT_REQUESTS: GameRequest[] = [
    { type: RequestType.Create, ...MOCK_PLAYER },
    { type: RequestType.Join, code: 'ABC234', ...MOCK_PLAYER },
    {
      type: RequestType.Recover,
      code: 'ABC234',
      name: 'Mint',
      pin: '012345',
    },
  ];

  class FakeSocket {
    static all: FakeSocket[] = [];

    static get latest(): FakeSocket {
      const socket = FakeSocket.all.at(-1);
      if (!socket) {
        throw new Error('no socket was opened');
      }
      return socket;
    }

    readonly url: string;
    readonly sent: unknown[] = [];
    isClosed = false;
    onopen: (() => void) | null = null;
    onclose: (() => void) | null = null;
    onmessage: ((event: { data: string }) => void) | null = null;

    constructor(url: string) {
      this.url = url;
      FakeSocket.all.push(this);
    }

    send(text: string) {
      this.sent.push(JSON.parse(text));
    }

    close() {
      if (this.isClosed) {
        return;
      }
      this.isClosed = true;
      this.onclose?.();
    }

    open() {
      this.onopen?.();
    }

    receiveText(data: string) {
      this.onmessage?.({ data });
    }

    receive(message: object) {
      this.receiveText(JSON.stringify(message));
    }

    receiveReply(name: string, id: string) {
      this.receive({ ...JSON.parse(readMessage(name)), id });
    }
  }

  const recallSeatSpy = vi.fn<() => Session | undefined>();
  const rememberSeatSpy = vi.fn<(session: Session) => boolean>();
  const forgetSeatSpy = vi.fn<() => void>();
  const clearRoomAddressSpy = vi.fn<() => void>();
  vi.doMock('./utils/recallSeat', () => ({
    default: recallSeatSpy,
  }));
  vi.doMock('./utils/rememberSeat', () => ({
    default: rememberSeatSpy,
  }));
  vi.doMock('./utils/forgetSeat', () => ({
    default: forgetSeatSpy,
  }));

  vi.doMock('./utils/clearRoomAddress', () => ({
    default: clearRoomAddressSpy,
  }));

  const { default: GameConnection } = await import('.');

  const start = () => {
    const connection = new GameConnection(MOCK_URL);
    connection.start();
    return { connection, socket: FakeSocket.latest };
  };

  const connect = () => {
    const started = start();
    started.socket.open();
    return started;
  };

  // NOTE: Resuming the saved seat uses request ID "1", so the next request is "2".
  const enterRoom = () => {
    recallSeatSpy.mockReturnValue(MOCK_SESSION);
    const connected = connect();
    connected.socket.receiveReply('reply-seated', '1');
    connected.socket.receiveText(readMessage('state-lobby'));
    return connected;
  };

  beforeEach(() => {
    FakeSocket.all = [];
    recallSeatSpy.mockReturnValue(undefined);
    rememberSeatSpy.mockReturnValue(true);
    vi.stubGlobal('WebSocket', FakeSocket);
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  describe('function', () => {
    describe('getState()', () => {
      describe('before start()', () => {
        it('should be offline at the door and not busy', () => {
          const connection = new GameConnection(MOCK_URL);

          expect(connection.getState()).toEqual({
            place: { at: 'door', isOnline: false },
            isBusy: false,
          });
          expect(FakeSocket.all).toHaveLength(0);
        });
      });

      describe('nothing has changed', () => {
        it('should return the same object', () => {
          const { connection } = connect();

          expect(connection.getState()).toBe(connection.getState());
        });
      });
    });

    describe('start()', () => {
      describe('no seat is saved', () => {
        it('should open a socket and stay offline at the door', () => {
          const { connection, socket } = start();

          expect(recallSeatSpy).toHaveBeenCalledExactlyOnceWith();
          expect(socket.url).toBe('ws://localhost/ws');
          expect(connection.getState().place).toEqual({
            at: 'door',
            isOnline: false,
          });
        });

        it('should be online at the door once the socket opens and send nothing', () => {
          const { connection, socket } = connect();

          expect(connection.getState().place).toEqual({
            at: 'door',
            isOnline: true,
          });
          expect(socket.sent).toEqual([]);
        });
      });

      describe('a seat is saved', () => {
        beforeEach(() => {
          recallSeatSpy.mockReturnValue(MOCK_SESSION);
        });

        it('should be returning before the socket opens', () => {
          const { connection } = start();

          expect(connection.getState().place).toEqual({
            at: 'returning',
            isOnline: false,
          });
        });

        it('should ask to resume the seat once the socket opens', () => {
          const { socket } = connect();

          expect(socket.sent).toEqual([
            { id: '1', type: 'resume', code: 'ABC234', token: 'secret' },
          ]);
        });

        it('should show the room once it arrives', () => {
          const { connection } = enterRoom();

          expect(connection.getState()).toEqual({
            isBusy: false,
            place: { at: 'room', isOnline: true, room: MOCK_LOBBY.room },
          });
          expect(rememberSeatSpy).toHaveBeenCalledExactlyOnceWith(MOCK_SESSION);
        });
      });

      describe('the saved seat is gone', () => {
        beforeEach(() => {
          recallSeatSpy.mockReturnValue(MOCK_SESSION);
        });

        it.each(['SESSION_EXPIRED', 'ROOM_NOT_FOUND'])(
          'should forget the seat and go to the door when refused with %s',
          (code) => {
            const { connection, socket } = connect();

            socket.receive({
              type: 'reply',
              id: '1',
              ok: false,
              error: { code },
            });

            expect(connection.getState()).toEqual({
              isBusy: false,
              problem: { code },
              place: { at: 'door', isOnline: true },
            });
            expect(forgetSeatSpy).toHaveBeenCalledExactlyOnceWith();
            expect(clearRoomAddressSpy).not.toHaveBeenCalled();
            expect(socket.isClosed).toBe(false);
          },
        );

        it('should not resume the forgotten seat after a reconnect', () => {
          const { socket } = connect();
          socket.receive({
            type: 'reply',
            id: '1',
            ok: false,
            error: { code: 'SESSION_EXPIRED' },
          });

          socket.close();
          vi.advanceTimersByTime(500);
          FakeSocket.latest.open();

          expect(FakeSocket.latest.sent).toEqual([]);
        });
      });

      describe('resuming is refused for another reason', () => {
        beforeEach(() => {
          recallSeatSpy.mockReturnValue(MOCK_SESSION);
        });

        it('should keep the seat and try again on a new socket', () => {
          const { connection, socket } = connect();

          socket.receive({
            type: 'reply',
            id: '1',
            ok: false,
            error: { code: 'TOO_MANY_REQUESTS' },
          });

          expect(socket.isClosed).toBe(true);
          expect(connection.getState()).toEqual({
            isBusy: false,
            place: {
              at: 'returning',
              isOnline: false,
            },
          });
          vi.advanceTimersByTime(500);
          FakeSocket.latest.open();
          expect(FakeSocket.latest.sent).toEqual([
            { id: '2', type: 'resume', code: 'ABC234', token: 'secret' },
          ]);
          expect(forgetSeatSpy).not.toHaveBeenCalled();
        });
      });

      describe.each<[string, (socket: FakeSocket) => void]>([
        ['has no answer', () => vi.advanceTimersByTime(10_000)],
        ['cannot be read', (socket) => socket.receive({ type: 'chat' })],
      ])('resuming %s', (_case, fail) => {
        it('should try again without a problem', () => {
          recallSeatSpy.mockReturnValue(MOCK_SESSION);
          const { connection, socket } = connect();

          fail(socket);

          expect(socket.isClosed).toBe(true);
          expect(connection.getState().problem).toBeUndefined();
          vi.advanceTimersByTime(500);
          FakeSocket.latest.open();
          FakeSocket.latest.receiveText(readMessage('state-lobby'));
          expect(connection.getState()).toEqual({
            isBusy: false,
            place: { at: 'room', isOnline: true, room: MOCK_LOBBY.room },
          });
        });
      });

      describe('the server sends the room', () => {
        it.each(MOCK_ROOM_MESSAGES)('should show everything in %s', (name) => {
          const { connection, socket } = connect();

          socket.receiveText(readMessage(name));

          expect(connection.getState().place).toEqual({
            at: 'room',
            isOnline: true,
            room: JSON.parse(readMessage(name)).room,
          });
        });
      });

      describe('the server removes the player', () => {
        it.each([
          ['removed-by-host', 'REMOVED_BY_HOST'],
          ['removed-replaced', 'SEAT_REPLACED'],
        ])(
          'should go to the door and fail the running request on %s',
          async (name, code) => {
            const { connection, socket } = enterRoom();
            const acting = connection.send(MOCK_START);

            socket.receiveText(readMessage(name));

            await expect(acting).resolves.toBe(false);
            expect(connection.getState()).toEqual({
              isBusy: false,
              problem: { code },
              place: { at: 'door', isOnline: true },
            });
            expect(forgetSeatSpy).toHaveBeenCalledExactlyOnceWith();
            expect(clearRoomAddressSpy).toHaveBeenCalledExactlyOnceWith();
          },
        );

        it('should not resume the lost seat after a reconnect', () => {
          const { socket } = enterRoom();
          socket.receiveText(readMessage('removed-by-host'));

          socket.close();
          vi.advanceTimersByTime(500);
          FakeSocket.latest.open();

          expect(FakeSocket.latest.sent).toEqual([]);
        });
      });

      describe('the connection closes while idle', () => {
        it('should go offline without a problem', () => {
          const { connection, socket } = enterRoom();

          socket.close();

          expect(connection.getState()).toEqual({
            isBusy: false,
            place: { at: 'room', isOnline: false, room: MOCK_LOBBY.room },
          });
        });
      });

      describe('the connection closes while a request runs', () => {
        it('should fail the request, keep the room and resume it', async () => {
          const { connection, socket } = enterRoom();
          const acting = connection.send(MOCK_START);

          socket.close();

          await expect(acting).resolves.toBe(false);
          expect(connection.getState()).toEqual({
            isBusy: false,
            problem: { code: 'CONNECTION_DROPPED' },
            place: { at: 'room', isOnline: false, room: MOCK_LOBBY.room },
          });

          vi.advanceTimersByTime(500);
          FakeSocket.latest.open();
          expect(FakeSocket.latest.sent).toEqual([
            { id: '3', type: 'resume', code: 'ABC234', token: 'secret' },
          ]);
          expect(connection.getState().place).toMatchObject({
            isOnline: false,
          });

          FakeSocket.latest.receiveReply('reply-seated', '3');
          FakeSocket.latest.receiveText(readMessage('state-lobby'));
          expect(connection.getState()).toEqual({
            isBusy: false,
            place: { at: 'room', isOnline: true, room: MOCK_LOBBY.room },
          });
        });
      });

      describe('the connection closes at the door while a request runs', () => {
        it('should clear the problem once the door is reached again', async () => {
          const { connection, socket } = connect();
          const entering = connection.send(MOCK_CREATE);
          socket.close();
          await expect(entering).resolves.toBe(false);
          expect(connection.getState().problem).toEqual({
            code: 'CONNECTION_DROPPED',
          });

          vi.advanceTimersByTime(500);
          FakeSocket.latest.open();

          expect(connection.getState()).toEqual({
            isBusy: false,
            place: { at: 'door', isOnline: true },
          });
        });
      });

      describe('the player acts while offline', () => {
        it('should clear the problem once the room is back', async () => {
          const { connection, socket } = enterRoom();
          socket.close();
          await expect(connection.send(MOCK_START)).resolves.toBe(false);
          expect(connection.getState().problem).toEqual({ code: 'OFFLINE' });

          vi.advanceTimersByTime(500);
          FakeSocket.latest.open();
          FakeSocket.latest.receiveText(readMessage('state-lobby'));

          expect(connection.getState().problem).toBeUndefined();
        });
      });

      describe('the connection drops after the player was removed', () => {
        it('should keep saying why once the door is reached again', () => {
          const { connection, socket } = enterRoom();
          socket.receiveText(readMessage('removed-by-host'));

          socket.close();
          vi.advanceTimersByTime(500);
          FakeSocket.latest.open();

          expect(connection.getState()).toEqual({
            isBusy: false,
            problem: { code: 'REMOVED_BY_HOST' },
            place: { at: 'door', isOnline: true },
          });
        });
      });

      describe('the connection keeps closing', () => {
        it('should wait twice as long after each failed attempt, up to ten seconds', () => {
          start();

          for (const delay of [500, 1000, 2000, 4000, 8000, 10_000, 10_000]) {
            const attempts = FakeSocket.all.length;
            FakeSocket.latest.close();
            vi.advanceTimersByTime(delay - 1);
            expect(FakeSocket.all).toHaveLength(attempts);
            vi.advanceTimersByTime(1);
            expect(FakeSocket.all).toHaveLength(attempts + 1);
          }
        });

        it('should start the waits over once the door is reached', () => {
          start();
          FakeSocket.latest.close();
          vi.advanceTimersByTime(500);
          FakeSocket.latest.close();
          vi.advanceTimersByTime(1000);
          FakeSocket.latest.open();

          FakeSocket.latest.close();
          vi.advanceTimersByTime(500);

          expect(FakeSocket.all).toHaveLength(4);
        });

        it('should start the waits over once the room arrives', () => {
          recallSeatSpy.mockReturnValue(MOCK_SESSION);
          start();
          FakeSocket.latest.close();
          vi.advanceTimersByTime(500);
          FakeSocket.latest.close();
          vi.advanceTimersByTime(1000);
          FakeSocket.latest.open();
          FakeSocket.latest.receiveText(readMessage('state-lobby'));

          FakeSocket.latest.close();
          vi.advanceTimersByTime(500);

          expect(FakeSocket.all).toHaveLength(4);
        });

        it('should start the waits over once the saved seat is refused', () => {
          recallSeatSpy.mockReturnValue(MOCK_SESSION);
          start();
          FakeSocket.latest.close();
          vi.advanceTimersByTime(500);
          FakeSocket.latest.open();
          FakeSocket.latest.receive({
            type: 'reply',
            id: '1',
            ok: false,
            error: { code: 'ROOM_NOT_FOUND' },
          });

          FakeSocket.latest.close();
          vi.advanceTimersByTime(500);

          expect(FakeSocket.all).toHaveLength(3);
        });
      });

      describe('a given-up socket still speaks', () => {
        it('should ignore its messages', () => {
          const { connection, socket } = enterRoom();
          socket.close();

          socket.receiveText(readMessage('removed-by-host'));

          expect(connection.getState().place).toMatchObject({ at: 'room' });
          expect(forgetSeatSpy).not.toHaveBeenCalled();
        });

        it('should ignore its close', () => {
          const { socket } = connect();
          socket.close();

          socket.onclose?.();
          vi.advanceTimersByTime(10_000);

          expect(FakeSocket.all).toHaveLength(2);
        });
      });

      describe('a message cannot be read', () => {
        it('should drop the socket, report it and reconnect', () => {
          const { connection, socket } = enterRoom();

          socket.receive({ type: 'chat' });

          expect(socket.isClosed).toBe(true);
          expect(connection.getState()).toEqual({
            isBusy: false,
            problem: { code: 'MESSAGE_UNREADABLE' },
            place: { at: 'room', isOnline: false, room: MOCK_LOBBY.room },
          });
          vi.advanceTimersByTime(500);
          expect(FakeSocket.all).toHaveLength(2);
        });

        it('should keep the problem after the room is back', () => {
          const { connection, socket } = enterRoom();
          socket.receive({ type: 'chat' });

          vi.advanceTimersByTime(500);
          FakeSocket.latest.open();
          FakeSocket.latest.receiveText(readMessage('state-lobby'));

          expect(connection.getState()).toMatchObject({
            problem: { code: 'MESSAGE_UNREADABLE' },
            place: { at: 'room', isOnline: true },
          });
        });
      });
    });

    describe('subscribe()', () => {
      describe('normal behavior', () => {
        it('should call the listener after each change until unsubscribed', () => {
          const { connection, socket } = connect();
          const listenerSpy = vi.fn();
          const unsubscribe = connection.subscribe(listenerSpy);

          void connection.send(MOCK_CREATE);
          expect(listenerSpy).toHaveBeenCalledExactlyOnceWith();

          unsubscribe();
          socket.receiveText(readMessage('state-lobby'));
          expect(listenerSpy).toHaveBeenCalledExactlyOnceWith();
        });
      });
    });

    describe('dismissProblem()', () => {
      describe('a problem is shown', () => {
        it('should clear it', async () => {
          const { connection } = start();
          await connection.send(MOCK_CREATE);
          expect(connection.getState().problem).toEqual({ code: 'OFFLINE' });

          connection.dismissProblem();

          expect(connection.getState().problem).toBeUndefined();
        });
      });
    });

    describe('send()', () => {
      describe('every request type', () => {
        it('should write each one the way the server reads it', async () => {
          const settings = {
            category: Category.Food,
            undercovers: 2,
            whiteGuys: 1,
          };
          const player = { name: 'Mint', avatar: 2, pin: '012345' };
          const stage = { stageId: 's1' };
          const requests: GameRequest[] = [
            { type: RequestType.Create, ...player },
            { type: RequestType.Join, code: 'ABC234', ...player },
            { type: RequestType.Resume, code: 'ABC234', token: 'secret' },
            {
              type: RequestType.Recover,
              code: 'ABC234',
              name: 'Mint',
              pin: '012345',
            },
            { type: RequestType.Leave },
            { type: RequestType.UpdateSettings, settings, ...stage },
            { type: RequestType.StartGame, ...stage },
            { type: RequestType.ConfirmSecret, ...stage },
            { type: RequestType.GiveClue, text: 'sweet', ...stage },
            { type: RequestType.SkipSpeaker, ...stage },
            { type: RequestType.CastVote, targetId: 'p2', ...stage },
            { type: RequestType.CloseVote, ...stage },
            { type: RequestType.GuessWord, text: 'tea', ...stage },
            { type: RequestType.SkipGuess, ...stage },
            { type: RequestType.Continue, ...stage },
            { type: RequestType.PlayAgain, ...stage },
            { type: RequestType.RemovePlayer, targetId: 'p2', ...stage },
          ];
          const { connection, socket } = connect();

          for (const request of requests) {
            const sending = connection.send(request);
            socket.receive({
              type: 'reply',
              id: String(socket.sent.length),
              ok: true,
            });
            await expect(sending).resolves.toBe(true);
          }

          expect(socket.sent).toEqual(
            JSON.parse(readFileSync(`${MOCK_SAMPLES}/requests.json`, 'utf8')),
          );
        });
      });

      describe('not connected yet', () => {
        it('should report being offline and send nothing', async () => {
          const { connection, socket } = start();

          await expect(connection.send(MOCK_CREATE)).resolves.toBe(false);

          expect(connection.getState().problem).toEqual({ code: 'OFFLINE' });
          expect(socket.sent).toEqual([]);
        });
      });

      describe('the saved seat is not resumed yet', () => {
        it('should report being offline and send only the resume', async () => {
          recallSeatSpy.mockReturnValue(MOCK_SESSION);
          const { connection, socket } = connect();

          await expect(connection.send(MOCK_CREATE)).resolves.toBe(false);

          expect(connection.getState().problem).toEqual({ code: 'OFFLINE' });
          expect(socket.sent).toHaveLength(1);
        });
      });

      describe('another request is running', () => {
        it('should refuse the second one without a problem', async () => {
          const { connection, socket } = connect();
          void connection.send(MOCK_CREATE);

          await expect(connection.send(MOCK_CREATE)).resolves.toBe(false);

          expect(socket.sent).toHaveLength(1);
          expect(connection.getState()).toMatchObject({ isBusy: true });
          expect(connection.getState().problem).toBeUndefined();
        });
      });

      describe('a problem is left from before', () => {
        it('should clear it when the new request starts', async () => {
          const { connection, socket } = start();
          await connection.send(MOCK_CREATE);
          socket.open();

          void connection.send(MOCK_CREATE);

          expect(connection.getState().problem).toBeUndefined();
          expect(connection.getState().isBusy).toBe(true);
        });
      });

      describe('the server refuses the request', () => {
        it('should report the refusal and stay at the door', async () => {
          const { connection, socket } = connect();
          const entering = connection.send(MOCK_CREATE);

          socket.receiveReply('reply-refused-limit', '1');

          await expect(entering).resolves.toBe(false);
          expect(connection.getState()).toEqual({
            isBusy: false,
            problem: { code: 'TEXT_LENGTH', limit: 80 },
            place: { at: 'door', isOnline: true },
          });
          expect(forgetSeatSpy).not.toHaveBeenCalled();
          expect(socket.isClosed).toBe(false);
        });
      });

      describe('the reply answers another request', () => {
        it('should keep waiting', () => {
          const { connection, socket } = connect();
          void connection.send(MOCK_CREATE);

          socket.receiveReply('reply-refused', '9');

          expect(connection.getState()).toMatchObject({ isBusy: true });
          expect(connection.getState().problem).toBeUndefined();
        });
      });

      describe('a seat is being taken', () => {
        it.each(MOCK_SEAT_REQUESTS)(
          'should save the seat and stay busy until the room arrives for $type',
          async (request) => {
            const { connection, socket } = connect();
            const entering = connection.send(request);

            socket.receiveReply('reply-seated', '1');

            expect(rememberSeatSpy).toHaveBeenCalledExactlyOnceWith(
              MOCK_SESSION,
            );
            expect(connection.getState()).toMatchObject({
              isBusy: true,
              place: { at: 'door' },
            });

            socket.receiveText(readMessage('state-lobby'));

            await expect(entering).resolves.toBe(true);
            expect(connection.getState()).toEqual({
              isBusy: false,
              place: { at: 'room', isOnline: true, room: MOCK_LOBBY.room },
            });
          },
        );
      });

      describe('the seat cannot be saved', () => {
        it('should still enter the room and say so', async () => {
          rememberSeatSpy.mockReturnValue(false);
          const { connection, socket } = connect();
          const entering = connection.send(MOCK_CREATE);

          socket.receiveReply('reply-seated', '1');
          socket.receiveText(readMessage('state-lobby'));

          await expect(entering).resolves.toBe(true);
          expect(connection.getState()).toMatchObject({
            problem: { code: 'SEAT_NOT_SAVED' },
            place: { at: 'room', isOnline: true },
          });
        });
      });

      describe('the room changes while a command is running', () => {
        it('should stay busy until the reply', async () => {
          const { connection, socket } = enterRoom();
          const acting = connection.send(MOCK_START);

          socket.receiveText(readMessage('state-reveal'));
          expect(connection.getState().isBusy).toBe(true);

          socket.receiveReply('reply-done', '2');
          await expect(acting).resolves.toBe(true);
          expect(connection.getState().isBusy).toBe(false);
        });
      });

      describe('leaving the room', () => {
        it('should forget the seat and go to the door', async () => {
          const { connection, socket } = enterRoom();
          const leaving = connection.send({ type: RequestType.Leave });

          socket.receiveReply('reply-done', '2');

          await expect(leaving).resolves.toBe(true);
          expect(connection.getState()).toEqual({
            isBusy: false,
            place: { at: 'door', isOnline: true },
          });
          expect(forgetSeatSpy).toHaveBeenCalledExactlyOnceWith();
          expect(clearRoomAddressSpy).toHaveBeenCalledExactlyOnceWith();
        });
      });

      describe('the answer arrives in time', () => {
        it('should not time out afterwards', async () => {
          const { connection, socket } = enterRoom();
          const acting = connection.send(MOCK_START);
          socket.receiveReply('reply-done', '2');
          await expect(acting).resolves.toBe(true);

          vi.advanceTimersByTime(10_000);

          expect(socket.isClosed).toBe(false);
          expect(connection.getState().problem).toBeUndefined();
        });
      });

      describe('no answer for ten seconds', () => {
        it('should fail the request and open a new connection', async () => {
          const { connection, socket } = enterRoom();
          const acting = connection.send(MOCK_START);

          vi.advanceTimersByTime(9999);
          expect(connection.getState().isBusy).toBe(true);
          vi.advanceTimersByTime(1);

          await expect(acting).resolves.toBe(false);
          expect(socket.isClosed).toBe(true);
          expect(connection.getState()).toMatchObject({
            problem: { code: 'REQUEST_TIMED_OUT' },
            place: { at: 'room', isOnline: false },
          });
        });

        it('should keep the problem after the room is back', async () => {
          const { connection } = enterRoom();
          void connection.send(MOCK_START);
          vi.advanceTimersByTime(10_000);

          vi.advanceTimersByTime(500);
          FakeSocket.latest.open();
          FakeSocket.latest.receiveReply('reply-seated', '3');
          FakeSocket.latest.receiveText(readMessage('state-lobby'));

          expect(connection.getState()).toMatchObject({
            problem: { code: 'REQUEST_TIMED_OUT' },
            place: { at: 'room', isOnline: true },
          });
        });
      });
    });
  });
});

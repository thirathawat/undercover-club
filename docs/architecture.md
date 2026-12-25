# Architecture

The server owns the game. The client shows what the server sent to this player and asks for changes over one WebSocket. Rooms exist only in the server's memory; there is no database.

```mermaid
flowchart LR
  subgraph Phone
    screens[Screens] --> connection[GameConnection]
  end
  subgraph Server
    server[internal/server] --> protocol[internal/protocol]
    protocol --> game[internal/game]
    server --> game
  end
  connection <-->|"/ws"| server
```

## Server

| Package             | Owns                                                                             |
| ------------------- | -------------------------------------------------------------------------------- |
| `cmd/undercover`    | Configuration, startup and shutdown                                              |
| `internal/server`   | Connections, rooms, request limits and the built client                          |
| `internal/protocol` | The JSON of requests and messages                                                |
| `internal/game`     | The rules: seats, PINs, settings, stages, votes and winners, without network I/O |

- **Changes:** a `Room` changes only through its own methods, and every game command goes through `Room.Do`.
- **Secrets:** `Room.View` builds what one player may see. Secrets are left out there, before the transport is involved.
- **Concurrency:** one mutex guards all rooms. After a change, the server sends every connected player in the room their own view.
- **Limits:** each limit sits beside the code that enforces it, in all three `internal` packages.

## Stages of a game

```mermaid
stateDiagram-v2
  [*] --> lobby
  lobby --> reveal: host starts
  reveal --> clue: everyone is ready
  clue --> vote: everyone gave a clue
  vote --> result: votes counted
  vote --> guess: White Guy voted out
  vote --> finished: a side has won
  guess --> result: wrong or skipped
  guess --> finished: right, or a side has won
  result --> clue: next round
  result --> vote: runoff
  finished --> lobby: play again
```

A player leaving can also finish the game or move it to the next stage.

## Contract

Every request has an `id` and a `type`. The server answers with three kinds of message:

| Message   | Sent                                                                         |
| --------- | ---------------------------------------------------------------------------- |
| `reply`   | Once per readable request, with its `id` and either success or an error code |
| `state`   | To everyone in a room after it changes                                       |
| `removed` | To a phone whose player the host removed, or whose seat another phone took   |

- **Order:** when entering a room, the reply comes before the state, because the client needs its seat first. For a command, the state comes before the reply.
- **Stale commands:** each stage has an ID. A command names the stage it was given on, and the server refuses it once the stage has changed.
- **Errors:** a refusal is a code, with a limit where the rule has one. The client owns the Thai text.
- **Samples:** `internal/protocol/testdata` holds a sample of every request and message. The server's tests and the client's specs check the same files, so a change on one side fails the tests of the other.

After an intended change to a request, edit `requests.json` by hand. After an intended change to a message, rewrite the message samples:

```sh
go test ./internal/protocol -update
```

## Client

```
src/client       starts the app, global styles
src/common       components, hooks and utils without game knowledge
src/modules
  connection     socket, seat, decoding, state of the connection
  root           app shell
  entry          creating, joining and recovering
  room           the room, its stages and dialogs
  rules          how to play
src/testUtils    builders and setup for the specs
```

### Where code belongs

- Each script has a folder with `index`, its spec, and its own types, texts and styles. `src/client` starts the app and is covered by the browser tests instead.
- Something used by one script lives inside that script's folder. Something shared moves up to the nearest common owner.
- `common` imports no module, `connection` imports no screen, and pages do not import each other. ESLint checks these rules.

### State

- `GameConnection` is the only store. `useGameState()` reads it, and screens derive the rest while rendering.
- `RoomPage` provides `RoomContext`: the room, whether sending is blocked, and `sendCommand()`, which adds the stage. Parts of the room read it through `useRoomContext()`; a part that only shows a value takes props.
- `StageView` and `SecretCard` are keyed by stage, which clears what was typed or revealed when the stage changes.
- The app is one bundle, so any page can open once the app has started.

## Tests

| Where                 | Proves                                                                                                  |
| --------------------- | ------------------------------------------------------------------------------------------------------- |
| `internal/game`       | Every rule, by playing through commands                                                                 |
| `internal/protocol`   | The JSON of every request and message                                                                   |
| `internal/server`     | Real sockets: seating, order of messages, limits and shutdown                                           |
| `src/**/index.spec.*` | One script at a time, with its collaborators replaced                                                   |
| `e2e`                 | The built app with real sockets: whole games, reconnecting, focus across pages and fit on small screens |

A rule's edge cases belong to `internal/game`. Add a browser test only for a connection between the parts that no other test crosses.

```
e2e/specs      one file per concern: entry, seat, game, layout, accessibility
e2e/pages      `Phone`, one player's phone, made of the entry, room and stage screens
e2e/fixtures   `test`, which opens phones and gathers them in a new room
e2e/flows      steps that need several phones, such as dealing or voting someone out
```

# Operations

One process serves the built client, the WebSocket at `/ws` and a health check. Run a single instance: rooms live in its memory and are not shared.

## Run without Docker

You need the Node.js and Go versions from the [quick start](../README.md#quick-start).

1. Install the packages:

   ```sh
   npm ci
   ```

2. Build the client into `dist`:

   ```sh
   npm run build
   ```

3. Build the server:

   ```sh
   go build -trimpath -o bin/undercover ./cmd/undercover
   ```

4. Start it from the project folder:

   ```sh
   PORT=8080 WEB_DIR=dist ./bin/undercover
   ```

The server logs `Undercover Club is ready` with its address.

## Configuration

| Variable  | Default                       | Purpose                    |
| --------- | ----------------------------- | -------------------------- |
| `PORT`    | `8080`                        | Port the server listens on |
| `WEB_DIR` | `dist`, `/app/dist` in Docker | Folder of the built client |

## Put it behind HTTPS

The server speaks plain HTTP, so a public deployment needs a reverse proxy that terminates HTTPS. The proxy must:

- pass WebSocket upgrades on `/ws`;
- keep the original `Host` header, because the server accepts a WebSocket only from its own origin.

Browsers allow copying the invitation link with one tap only over HTTPS or on `localhost`. Elsewhere the app shows the link for copying by hand.

## Check health

`GET /healthz` returns `{"ok":true}` while the process is serving requests. It does not check that the client files exist or that a game can be played.

## Restart or release

A restart ends every room, and players cannot recover them. Restart when no game is running.

On `SIGTERM` or an interrupt, the server stops accepting requests, waits up to five seconds for those in progress, then closes the open connections.

Release the client and the server together. An older client is not supported, so players with the page open must reload after a release.

## Limits

| Limit                                                 | Value            |
| ----------------------------------------------------- | ---------------- |
| Connections per server                                | 1,024            |
| Rooms per server                                      | 500              |
| Requests per connection                               | 40 in 10 seconds |
| Size of one request                                   | 16 KiB           |
| Life of a room with nobody connected                  | 6 hours          |
| Clue notebook entries, above which no new game starts | 1,800            |

A room has no player limit of its own. Every change sends each player the whole room with its clue notebook, so the cost grows with the number of players and the length of the notebook. The app has not been load-tested; try your group size before a large event.

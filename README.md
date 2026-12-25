# Undercover Club

[![CI](https://github.com/thirathawat/undercover-club/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/thirathawat/undercover-club/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

![Undercover Club: one word, one clue, who is undercover?](docs/assets/cover.jpg)

Undercover Club is a social deduction game for friends in the same room. Each player reads a secret word on their own phone, gives a clue about it, and votes for the player whose word seems different. The conversation happens out loud. The app deals the words, counts the votes and keeps a notebook of the clues.

Players need only a browser: there is nothing to install and no account to create. The interface and the words are in Thai; the code and documentation are in English.

![Three phone screens: a clue, a vote and the final result](docs/assets/screens.jpg)

## How a game works

1. One player creates a room with a name and a six-digit PIN, then shares the room code or invitation link. A game needs at least three players.
2. Everyone reads their secret. Most players are civilians and share one word. The Undercover players hold a similar word and are not told that it differs.
3. Players take turns giving one clue each, then vote. The player with the most votes is out.
4. Rounds repeat until every Undercover player is out, or they are at least as many as the civilians.

The host can also add White Guy, a player with no word who has to bluff and plays against the civilians. [Game rules](docs/game-rules.md) covers every role, tied votes, disconnections and returning to a seat.

## Quick start

You need [Node.js](https://nodejs.org/) 24.15 or a later 24.x release, or 26 and later, and [Go](https://go.dev/) 1.26.4 or later.

1. Install the packages:

   ```sh
   npm ci
   ```

2. Start the game server:

   ```sh
   npm run dev:server
   ```

3. In a second terminal, start the client:

   ```sh
   npm run dev
   ```

4. Open <http://localhost:3017>.

To play on real phones, connect them to the same Wi-Fi and open the network address that Vite prints.

## Run the production build

Docker builds the client and the server into one image:

```sh
docker build -t undercover-club .
```

```sh
docker run --rm -p 8080:8080 undercover-club
```

Open <http://localhost:8080>. [Operations](docs/operations.md) covers running without Docker, configuration, HTTPS, limits and restarts.

## Technology

| Part      | Built with                                                                     |
| --------- | ------------------------------------------------------------------------------ |
| Client    | React, TypeScript and Vite, with CSS Modules and Valibot for incoming messages |
| Server    | Go, with rooms kept in memory                                                  |
| Transport | One WebSocket per phone                                                        |
| Tests     | Go tests, Vitest and Playwright                                                |

## Documentation

| Document                             | Read it to                                             |
| ------------------------------------ | ------------------------------------------------------ |
| [Game rules](docs/game-rules.md)     | Learn the roles, the winners and the exceptions        |
| [Operations](docs/operations.md)     | Configure, deploy and restart the server               |
| [Architecture](docs/architecture.md) | Find where code belongs and how the two sides talk     |
| [Design](docs/design.md)             | Change the interface without breaking its rules        |
| [Contributing](CONTRIBUTING.md)      | Set up the checks and prepare a pull request           |
| [Security](SECURITY.md)              | Report a vulnerability and see how secrets are handled |

## License

Released under the [MIT License](LICENSE).

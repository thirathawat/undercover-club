# Contributing

Keep each change focused on one problem, and describe that problem in the pull request.

## Set up

Follow the [quick start](README.md#quick-start), then install the browser that the end-to-end tests use:

```sh
npx playwright install chromium
```

To run the Go and TypeScript linters before each commit, install [pre-commit](https://pre-commit.com/) and enable it:

```sh
pre-commit install
```

## Run the checks

| Command                                  | Checks                                           |
| ---------------------------------------- | ------------------------------------------------ |
| `gofmt -l cmd internal`                  | Go formatting; it should print nothing           |
| `go vet ./cmd/... ./internal/...`        | Common mistakes in the Go code                   |
| `go test -race ./cmd/... ./internal/...` | Rules, messages and the server                   |
| `npm test`                               | Client scripts, each with its own spec           |
| `npm run lint`                           | ESLint, including which folders may import which |
| `npm run format:check`                   | Prettier                                         |
| `npm run build`                          | Types and the production build                   |
| `npm run test:e2e`                       | Whole games in Chromium, against the built app   |

Run `npm run build` before `npm run test:e2e`; the browser tests use the files in `dist`. CI runs the same checks, and also builds and starts the Docker image.

Two TypeScript versions are installed on purpose. `tsc` is TypeScript 7, from the `@typescript/native` alias. ESLint loads TypeScript 6 through the `typescript` alias, because `typescript-eslint` does not support version 7 yet. Update both by hand; Dependabot may skip aliased packages.

## Make the change

- Read [Architecture](docs/architecture.md) for where code belongs, and [Design](docs/design.md) before changing the interface.
- Cover a changed behavior with a test that fails without the change.
- When the JSON between client and server changes, change both sides together and refresh the samples as [Contract](docs/architecture.md#contract) describes.
- Update the document that owns a fact when the fact changes, instead of repeating it elsewhere.

## Open a pull request

Explain the problem, what changed for players or operators, and how you checked it. Add screenshots for visible changes.

`main` accepts changes only through a pull request whose CI checks pass. Your contribution is released under the [MIT License](LICENSE).

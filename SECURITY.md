# Security

## Report a vulnerability

Report a vulnerability through [GitHub's private vulnerability reporting](https://github.com/thirathawat/undercover-club/security/advisories/new). Do not open a public issue for one that is not fixed yet.

Include the commit you tested, the impact and the steps to reproduce it. Leave out real PINs, room codes and other players' data.

## How secrets are handled

| Secret        | Handling                                                                                         |
| ------------- | ------------------------------------------------------------------------------------------------ |
| PIN           | The server keeps a salted hash. The client never puts the PIN in a URL or in browser storage.    |
| Session token | Kept in `sessionStorage`, so it belongs to one browser tab. Recovering a seat replaces it.       |
| Word and role | The server sends each player only their own secret until a role becomes public or the game ends. |

A PIN protects a seat in a party game, not an account. Players should not reuse a PIN that protects something else.

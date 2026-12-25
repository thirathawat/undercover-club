# Game rules

These are the rules the server enforces. The app shows players a shorter version under "วิธีเล่น".

## Roles

| Role       | Secret                                        | Players per game             |
| ---------- | --------------------------------------------- | ---------------------------- |
| Civilian   | The civilian word                             | Everyone else                |
| Undercover | A similar word, without being told it differs | One to three                 |
| White Guy  | No word, and knows it                         | None by default, at most one |

Civilians must outnumber the other roles when the game starts. That takes three players for one Undercover, or five for one Undercover and White Guy.

The host chooses the number of Undercover players, White Guy and the word category in the lobby.

## A round

1. Every living player gives one clue of up to 80 characters, in turn. White Guy is never chosen to open the first round.
2. Every living player votes once. Nobody can vote for themselves or change a vote, and only the totals are shown, once the vote is counted.
3. The player with the most votes is out, and their role is shown to everyone.

After the result, the host starts the next round. If the vote is tied, nobody is out and the host continues to a runoff between the tied players. If fewer than two of them are still playing, the next round starts instead.

## White Guy's guess

A White Guy who is voted out gets one guess at the civilian word. The right word wins the game for White Guy alone. After a wrong guess, the game continues or ends by the rules for winning.

The guess must match the word. Letter case and surrounding spaces do not matter, but synonyms and other spellings do not count. A White Guy who leaves or is removed before guessing loses the guess.

## Winning

| Winner                   | When                                                                                  |
| ------------------------ | ------------------------------------------------------------------------------------- |
| Civilians                | No Undercover or White Guy is left                                                    |
| Undercover               | They are at least as many as the civilians, with no White Guy left                    |
| White Guy                | They guess the word, or are at least as many as the civilians with no Undercover left |
| Undercover and White Guy | Together they are at least as many as the civilians                                   |

Both words and all roles are shown when the game ends. The clue notebook stays for the next game in the same room.

## When a player is missing

- If the player whose turn it is has disconnected, the host can skip their clue.
- Once every connected living player has voted, the host can close the vote without the others.
- If White Guy disconnects before guessing, the host can skip the guess.
- The host can remove anyone else in the lobby. During a game, the host can remove only a disconnected player.
- If the host disconnects, a connected player becomes the host.

A new game starts only when every player in the room is connected. New players can join only in the lobby.

## Returning to a seat

Reloading the page returns a player to their seat. From another tab or phone, the player enters the room code, their name and their PIN; letter case and surrounding spaces in the name do not matter. The seat keeps its word, vote and standing, and the previous phone loses it.

After five wrong PINs, the seat cannot be recovered until one minute after the first wrong attempt. A forgotten PIN cannot be reset. A player who leaves, or whom the host removes, cannot return to that seat.

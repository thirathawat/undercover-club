# Design

Undercover Club is a companion at the table. The secret word and the current task come first, and conversation stays between people.

## Visual language

- **Theme:** a light Material Design 3 theme with lavender surfaces, a white play area and an eye as the mark. The entry page greets players with a pair of eyes.
- **Tokens:** colors, type, spacing, shapes and durations live in [`tokens.css`](../src/client/styles/tokens.css). Components use the tokens instead of their own values.
- **Type:** IBM Plex Sans Thai for text, Sora for the wordmark and the room code. The app serves both fonts itself.
- **Buttons:** one filled button for the task at hand, tonal buttons for the rest.

## Layout

- A phone shows one of game, clues and players, with the navigation at the bottom. From `60rem`, the clues sit beside the game.
- Pages fit a width of 320px without sideways scrolling, including with 20-character names.
- Styles start from the narrowest screen and add to it.
- The parent places a component. A component's own styles set no outer margin or fixed position.

## Interaction

- **Secrets:** the secret is hidden until the player asks for it, and hidden again when the window loses focus, the view changes or the stage changes. While hidden, the card must not tell White Guy from anyone else.
- **Confirmation:** in a game, choosing alone sends nothing. Clues, votes, guesses, leaving and removing a player each need their own button or confirmation.
- **Failures:** text stays in the field when sending fails. Problems appear at the top and take the focus, unless a dialog is open.
- **Waiting:** a dialog that is waiting for the server stays open until the answer arrives.

## Accessibility

- Controls are at least 48px high; the history filters are 44px.
- Focus moves to the title of a new page, view or stage, and when the focused control disappears. A problem shown with a new page takes the focus instead. When a stage changes or a control disappears, the focus stays put if the player was somewhere else.
- A closed dialog returns focus to the control that opened it.
- State is never shown by color alone.
- Motion runs only when the player's system allows it, and nothing waits for an animation.

## Check a visual change

Look at the changed screens at 320px, 390px and desktop width, with long names and with the keyboard alone. The browser tests check the entry page and lobby at those widths, and a game at 320px, in Chromium. They do not cover other browsers, real phones or screen readers.

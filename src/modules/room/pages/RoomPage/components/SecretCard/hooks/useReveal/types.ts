/** What `useReveal()` gives. */
export interface UseRevealReturn {
  /** The secret shows. */
  isRevealed: boolean;
  /** Shows or conceals the secret. */
  toggle: () => void;
}

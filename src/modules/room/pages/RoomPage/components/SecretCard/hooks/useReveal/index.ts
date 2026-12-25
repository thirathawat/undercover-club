import { useEffect, useState } from 'react';
import type { UseRevealReturn } from './types';

/**
 * Starts concealed and conceals again whenever the player looks away.
 *
 * Listens to the window losing focus and the tab being hidden while mounted.
 *
 * @returns Whether the secret shows, and `toggle()`, new on every render
 *
 * @example
 * ```tsx
 * const { isRevealed, toggle } = useReveal()
 * ```
 */
export default function useReveal(): UseRevealReturn {
  const [isRevealed, setIsRevealed] = useState(false);

  useEffect(() => {
    /** Hides the secret when the player looks away. */
    const conceal = () => setIsRevealed(false);
    window.addEventListener('blur', conceal);
    document.addEventListener('visibilitychange', conceal);
    return () => {
      window.removeEventListener('blur', conceal);
      document.removeEventListener('visibilitychange', conceal);
    };
  }, []);

  /** Shows the secret, or hides it again. */
  const toggle = () => setIsRevealed((current) => !current);

  return { isRevealed, toggle };
}

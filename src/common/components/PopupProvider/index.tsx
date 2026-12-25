import { useCallback, useMemo, useState } from 'react';
import PopupContext from 'common/contexts/PopupContext';
import type { OpenPopup } from 'common/contexts/PopupContext/types';
import type { PopupProviderProps } from './types';

/**
 * Remembers which popup is open. Props: {@link PopupProviderProps}.
 *
 * Mount it once, around the app. One popup is open at a time.
 *
 * @example States
 * ```tsx
 * <PopupProvider><App /></PopupProvider>
 * ```
 */
export default function PopupProvider({ children }: PopupProviderProps) {
  const [popup, setPopup] = useState<OpenPopup>();

  /** Hides the popup only if it is still the one with this key. */
  const closePopup = useCallback((popupKey: string) => {
    setPopup((current) =>
      current?.popupKey === popupKey ? undefined : current,
    );
  }, []);
  const value = useMemo(
    () => ({ openPopup: setPopup, closePopup, popup }),
    [closePopup, popup],
  );

  return <PopupContext value={value}>{children}</PopupContext>;
}

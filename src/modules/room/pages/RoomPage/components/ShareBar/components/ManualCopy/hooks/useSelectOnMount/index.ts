import { useEffect, useRef } from 'react';

/**
 * Focuses a text field and selects its text when it appears.
 *
 * @returns A stable ref for the field
 *
 * @example
 * ```tsx
 * const inputRef = useSelectOnMount()
 * ```
 */
export default function useSelectOnMount() {
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
    inputRef.current?.select();
  }, []);

  return inputRef;
}

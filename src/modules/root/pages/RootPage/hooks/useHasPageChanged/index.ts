import { useState } from 'react';

/**
 * Tells the first page of a visit from the pages opened after it.
 *
 * @param page - Name of the current page
 * @returns False until `page` changes for the first time, then always true
 *
 * @example
 * ```tsx
 * const hasPageChanged = useHasPageChanged('door')
 * ```
 */
export default function useHasPageChanged(page: string): boolean {
  const [firstPage] = useState(page);
  const [hasChanged, setHasChanged] = useState(false);

  if (!hasChanged && page !== firstPage) {
    setHasChanged(true);
  }
  return hasChanged;
}

import { useState, type SyntheticEvent } from 'react';
import { RequestType } from 'modules/connection/constants';
import type { EntryRequest } from 'modules/connection/types';
import { PIN_FIELD_NAME } from 'modules/entry/pages/EntryPage/components/EntryCard/components/EntryForm/constants';
import type { EntryMode } from 'modules/entry/pages/EntryPage/types';
import { DEFAULT_AVATAR_INDEX } from './constants';
import type { UseEntryFormParams, UseEntryFormReturn } from './types';

/**
 * Keeps what the player typed, across modes, and sends the request of the
 * chosen mode.
 *
 * The PIN is not kept here. It is read from the form when it is submitted.
 *
 * @returns The field values with their setters, and the submit handler, which
 * is new on every render
 *
 * @example
 * ```tsx
 * const { name, setName, handleSubmit } = useEntryForm({
 *   mode: RequestType.Create,
 *   onEnter: send,
 * })
 * ```
 */
export default function useEntryForm({
  mode,
  invitedCode = '',
  onEnter,
}: UseEntryFormParams): UseEntryFormReturn {
  const [name, setName] = useState('');
  const [code, setCode] = useState(invitedCode);
  const [avatar, setAvatar] = useState(DEFAULT_AVATAR_INDEX);

  /** Sends the chosen mode's request, without reloading the page. */
  const handleSubmit = (event: SyntheticEvent<HTMLFormElement>) => {
    event.preventDefault();
    const pin = String(new FormData(event.currentTarget).get(PIN_FIELD_NAME));
    const player = { name: name.trim(), pin };
    const requests: Record<EntryMode, EntryRequest> = {
      [RequestType.Create]: { type: RequestType.Create, avatar, ...player },
      [RequestType.Join]: { type: RequestType.Join, code, avatar, ...player },
      [RequestType.Recover]: { type: RequestType.Recover, code, ...player },
    };
    onEnter(requests[mode]);
  };

  return { name, setName, code, setCode, avatar, setAvatar, handleSubmit };
}

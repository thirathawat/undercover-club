import type { Dispatch, SetStateAction, SyntheticEvent } from 'react';
import type { EntryFormProps } from 'modules/entry/pages/EntryPage/components/EntryCard/components/EntryForm/types';

/** Input of `useEntryForm()`. */
export type UseEntryFormParams = Pick<
  EntryFormProps,
  'mode' | 'invitedCode' | 'onEnter'
>;

/** What `useEntryForm()` gives the form. */
export interface UseEntryFormReturn {
  name: string;
  setName: Dispatch<SetStateAction<string>>;
  /** Code of the room to enter. */
  code: string;
  setCode: Dispatch<SetStateAction<string>>;
  /** Number of the chosen avatar. */
  avatar: number;
  setAvatar: Dispatch<SetStateAction<number>>;
  handleSubmit: (event: SyntheticEvent<HTMLFormElement>) => void;
}

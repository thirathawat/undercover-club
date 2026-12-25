import { RequestType } from 'modules/connection/constants';
import * as locales from 'modules/entry/pages/EntryPage/locales';
import type { EntryMode } from 'modules/entry/pages/EntryPage/types';

export const NOTE_MAPPER: Record<EntryMode, string> = {
  [RequestType.Create]: locales.CREATE_NOTE,
  [RequestType.Join]: locales.JOIN_NOTE,
  [RequestType.Recover]: locales.RECOVER_NOTE,
};

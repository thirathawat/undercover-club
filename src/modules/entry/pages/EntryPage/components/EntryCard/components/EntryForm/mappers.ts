import { RequestType } from 'modules/connection/constants';
import * as locales from 'modules/entry/pages/EntryPage/locales';
import type { EntryMode } from 'modules/entry/pages/EntryPage/types';

export const SUBMIT_TEXT_MAPPER: Record<EntryMode, string> = {
  [RequestType.Create]: locales.CREATE_SUBMIT,
  [RequestType.Join]: locales.JOIN_SUBMIT,
  [RequestType.Recover]: locales.RECOVER_SUBMIT,
};

export const SUBMITTING_TEXT_MAPPER: Record<EntryMode, string> = {
  [RequestType.Create]: locales.CREATE_SUBMITTING,
  [RequestType.Join]: locales.JOIN_SUBMITTING,
  [RequestType.Recover]: locales.RECOVER_SUBMITTING,
};

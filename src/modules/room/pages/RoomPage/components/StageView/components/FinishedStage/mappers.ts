import { Winner } from 'modules/connection/constants';
import * as locales from 'modules/room/locales/finished';
import type { WinnerText } from './types';

export const WINNER_TEXT_MAPPER: Record<Winner, WinnerText> = {
  [Winner.Civilian]: {
    title: locales.CIVILIAN_TITLE,
    description: locales.CIVILIAN_DESCRIPTION,
  },
  [Winner.Undercover]: {
    title: locales.UNDERCOVER_TITLE,
    description: locales.UNDERCOVER_DESCRIPTION,
  },
  [Winner.WhiteGuy]: {
    title: locales.WHITE_GUY_TITLE,
    description: locales.WHITE_GUY_DESCRIPTION,
  },
  [Winner.Infiltrators]: {
    title: locales.INFILTRATORS_TITLE,
    description: locales.INFILTRATORS_DESCRIPTION,
  },
};

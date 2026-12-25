import { Role } from 'modules/connection/constants';
import * as locales from 'modules/room/locales/result';

export const REVEALED_ROLE_TEXT_MAPPER: Record<Role, string> = {
  [Role.Civilian]: locales.WAS_CIVILIAN,
  [Role.Undercover]: locales.WAS_UNDERCOVER,
  [Role.WhiteGuy]: locales.WAS_WHITE_GUY,
};

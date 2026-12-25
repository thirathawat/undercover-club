import { Role } from 'modules/connection/constants';
import * as locales from 'modules/room/locales/room';

export const ROLE_TEXT_MAPPER: Record<Role, string> = {
  [Role.Civilian]: locales.CIVILIAN,
  [Role.Undercover]: locales.UNDERCOVER,
  [Role.WhiteGuy]: locales.WHITE_GUY,
};

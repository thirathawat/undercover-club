import { NO_WHITE_GUY } from 'modules/room/pages/RoomPage/constants';
import * as locales from 'modules/room/locales/settings';
import { CATEGORY_TEXT_MAPPER } from 'modules/room/pages/RoomPage/mappers';
import styles from './styles.module.css';
import type { LobbySettingsLinkProps } from './types';

/**
 * Sums up the settings and leads to them. Props: {@link LobbySettingsLinkProps}.
 *
 * @example States
 * ```tsx
 * <LobbySettingsLink settings={room.settings} onClick={handleSettingsOpen} />
 * ```
 */
export default function LobbySettingsLink({
  settings,
  onClick,
}: LobbySettingsLinkProps) {
  const { category, undercovers, whiteGuys } = settings;
  const summary = [
    CATEGORY_TEXT_MAPPER[category],
    locales.UNDERCOVER_SUMMARY(undercovers),
    ...(whiteGuys > NO_WHITE_GUY ? [locales.WHITE_GUY_SUMMARY] : []),
  ].join(locales.SUMMARY_SEPARATOR);

  return (
    <button className={styles.link} type="button" onClick={onClick}>
      <span>{summary}</span>
      <span className={styles.action}>{locales.OPEN}</span>
    </button>
  );
}

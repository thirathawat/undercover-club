import { Settings as SettingsIcon } from 'lucide-react';
import { RequestType, type Category } from 'modules/connection/constants';
import type { Settings } from 'modules/connection/types';
import { useRoomContext } from 'modules/room/contexts/RoomContext';
import { UNDERCOVER, WHITE_GUY } from 'modules/room/locales/room';
import * as locales from 'modules/room/locales/settings';
import panel from 'modules/room/pages/RoomPage/styles/panel.module.css';
import getMinimumPlayers from 'modules/room/utils/getMinimumPlayers';
import isViewerHost from 'modules/room/utils/isViewerHost';
import CategoryPicker from './components/CategoryPicker';
import SettingRow from './components/SettingRow';
import UndercoverStepper from './components/UndercoverStepper';
import WhiteGuyToggle from './components/WhiteGuyToggle';
import styles from './styles.module.css';

/**
 * Word pack and roles of the next game. Reads the room from the `RoomContext`.
 *
 * Every change is sent at once. Guests can only look.
 *
 * @example States
 * ```tsx
 * <GameSettings />
 * ```
 */
export default function GameSettings() {
  const { room, isDisabled, sendCommand } = useRoomContext();
  const { settings } = room;
  const isHost = isViewerHost(room);
  const isLocked = isDisabled || !isHost;

  /** Sends the settings with one of them changed. */
  const update = (change: Partial<Settings>) =>
    sendCommand({
      type: RequestType.UpdateSettings,
      settings: { ...settings, ...change },
    });
  /** Changes the word pack. */
  const handleCategoryChange = (category: Category) => update({ category });
  /** Changes how many Undercover there are. */
  const handleUndercoversChange = (undercovers: number) =>
    update({ undercovers });
  /** Changes whether there is a White Guy. */
  const handleWhiteGuysChange = (whiteGuys: number) => update({ whiteGuys });

  return (
    <section className={`${panel.panel} ${styles.settings}`}>
      <div className={panel.header}>
        <h2>
          <SettingsIcon size={21} aria-hidden="true" /> {locales.TITLE}
        </h2>
      </div>
      <p className={panel.description}>
        {isHost ? locales.HOST_DESCRIPTION : locales.GUEST_DESCRIPTION}
      </p>
      <h3 className={styles.label}>{locales.CATEGORY}</h3>
      <CategoryPicker
        value={settings.category}
        isDisabled={isLocked}
        onChange={handleCategoryChange}
      />
      <div className={styles.rows}>
        <SettingRow
          label={UNDERCOVER}
          description={locales.UNDERCOVER_DESCRIPTION}
        >
          <UndercoverStepper
            value={settings.undercovers}
            isDisabled={isLocked}
            onChange={handleUndercoversChange}
          />
        </SettingRow>
        <SettingRow
          label={WHITE_GUY}
          description={locales.WHITE_GUY_DESCRIPTION}
        >
          <WhiteGuyToggle
            value={settings.whiteGuys}
            isDisabled={isLocked}
            onChange={handleWhiteGuysChange}
          />
        </SettingRow>
      </div>
      <p className={styles.note}>
        {locales.MINIMUM(getMinimumPlayers(settings))}
      </p>
    </section>
  );
}

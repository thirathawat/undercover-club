import type { Settings } from 'modules/connection/types';

/** Props of the link from the lobby to the settings. */
export interface LobbySettingsLinkProps {
  settings: Settings;
  onClick: () => void;
}

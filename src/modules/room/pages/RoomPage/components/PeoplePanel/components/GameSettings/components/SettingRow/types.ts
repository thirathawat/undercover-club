import type { ReactNode } from 'react';

/** Props of one row of the settings. */
export interface SettingRowProps {
  label: string;
  description: string;
  /** The control that changes the setting. */
  children: ReactNode;
}

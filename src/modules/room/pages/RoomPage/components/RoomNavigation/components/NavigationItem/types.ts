import type { LucideIcon } from 'lucide-react';
import type { RoomView } from 'modules/room/pages/RoomPage/constants';

/** Props of one navigation button. */
export interface NavigationItemProps {
  view: RoomView;
  icon: LucideIcon;
  label: string;
  isCurrent: boolean;
  /** Called with `view`. */
  onSelect: (view: RoomView) => void;
  /** Hidden at 0. */
  badge?: number;
}

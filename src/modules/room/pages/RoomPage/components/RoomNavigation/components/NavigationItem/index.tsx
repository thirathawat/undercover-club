import { VIEW_ID_MAPPER } from 'modules/room/pages/RoomPage/mappers';
import styles from './styles.module.css';
import type { NavigationItemProps } from './types';

/**
 * Opens one view of the room. Props: {@link NavigationItemProps}.
 *
 * @example States
 * ```tsx
 * <NavigationItem
 *   view={RoomView.History}
 *   icon={NotebookPen}
 *   label="Clues"
 *   badge={3}
 *   onSelect={setView}
 *   isCurrent
 * />
 * ```
 */
export default function NavigationItem({
  view,
  icon: Icon,
  label,
  badge = 0,
  isCurrent,
  onSelect,
}: NavigationItemProps) {
  /** Opens this view. */
  const handleClick = () => onSelect(view);

  return (
    <button
      className={styles.item}
      type="button"
      aria-controls={VIEW_ID_MAPPER[view]}
      aria-current={isCurrent ? 'page' : undefined}
      onClick={handleClick}
    >
      <span className={styles.icon}>
        <Icon size={24} aria-hidden="true" />
        {badge > 0 && (
          <span className={styles.badge} aria-hidden="true">
            {badge}
          </span>
        )}
      </span>
      <span>{label}</span>
    </button>
  );
}

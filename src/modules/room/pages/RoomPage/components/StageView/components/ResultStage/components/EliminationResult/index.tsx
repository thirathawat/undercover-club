import Avatar from 'common/components/Avatar';
import { AvatarSize } from 'common/components/Avatar/constants';
import { ELIMINATED } from 'modules/room/locales/result';
import findPlayer from 'modules/room/utils/findPlayer';
import panel from 'modules/room/pages/RoomPage/styles/stagePanel.module.css';
import { REVEALED_ROLE_TEXT_MAPPER } from './mappers';
import styles from './styles.module.css';
import type { EliminationResultProps } from './types';

/**
 * Names the player who was voted out and reveals their role.
 * Props: {@link EliminationResultProps}.
 *
 * @example States
 * ```tsx
 * <EliminationResult
 *   players={room.players}
 *   eliminated={{ playerId: 'p2', role: Role.Undercover }}
 * />
 * ```
 */
export default function EliminationResult({
  players,
  eliminated,
}: EliminationResultProps) {
  const { playerId, role } = eliminated;
  const player = findPlayer({ players, id: playerId });
  if (!player) {
    return null;
  }

  return (
    <>
      <Avatar index={player.avatar} size={AvatarSize.Large} />
      <h2 className={panel.title} tabIndex={-1}>
        {ELIMINATED(player.name)}
      </h2>
      <span className={styles.role} data-role={role}>
        {REVEALED_ROLE_TEXT_MAPPER[role]}
      </span>
    </>
  );
}

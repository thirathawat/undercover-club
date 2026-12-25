import { Category, Phase, SecretKind } from 'modules/connection/constants';
import type { Room } from 'modules/connection/types';
import buildPlayer from 'testUtils/buildPlayer';
import type { BuildRoomParams } from './types';

/**
 * Builds a room for specs: three players in the lobby, seen by the host "a".
 *
 * @param changes - Whatever should differ from the default
 * @returns A new room
 *
 * @example
 * ```ts
 * buildRoom({ stage: { phase: Phase.Reveal } })
 * ```
 */
export default function buildRoom(changes: BuildRoomParams = {}): Room {
  return {
    code: 'ABC234',
    hostId: 'a',
    stageId: 'stage-1',
    game: 1,
    round: 1,
    settings: { category: Category.Food, undercovers: 1, whiteGuys: 0 },
    players: [
      buildPlayer({ id: 'a' }),
      buildPlayer({ id: 'b' }),
      buildPlayer({ id: 'c' }),
    ],
    self: { id: 'a', secret: { kind: SecretKind.None } },
    stage: { phase: Phase.Lobby },
    history: [],
    ...changes,
  };
}

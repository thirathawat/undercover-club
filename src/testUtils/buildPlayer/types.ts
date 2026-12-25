import type { Player } from 'modules/connection/types';

/** The ID, and anything that should differ from the default. */
export type BuildPlayerParams = Pick<Player, 'id'> & Partial<Player>;

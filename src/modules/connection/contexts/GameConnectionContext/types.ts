import type GameConnection from 'modules/connection/controllers/GameConnection';

/** What screens may do with the connection. Every function is stable. */
export type GameConnectionContextValue = Pick<
  GameConnection,
  'getState' | 'subscribe' | 'send' | 'dismissProblem'
>;

/** Props of one player's votes. */
export interface VoteTallyRowProps {
  name: string;
  count: number;
  /** All votes together, at least `count`. */
  total: number;
}

import { LocalProblemCode, RemovalReason } from 'modules/connection/constants';

export const REMOVAL_PROBLEM_CODE_MAPPER: Record<
  RemovalReason,
  LocalProblemCode
> = {
  [RemovalReason.ByHost]: LocalProblemCode.RemovedByHost,
  [RemovalReason.Replaced]: LocalProblemCode.SeatReplaced,
};

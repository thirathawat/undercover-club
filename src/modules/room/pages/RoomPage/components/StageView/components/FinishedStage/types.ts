import type { Phase } from 'modules/connection/constants';
import type { StageProps } from 'modules/room/pages/RoomPage/types';

/** Props of the FinishedStage component. */
export type FinishedStageProps = StageProps<Phase.Finished>;

/** Texts about one winner. */
export interface WinnerText {
  title: string;
  description: string;
}

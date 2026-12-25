import type { CopyStatus } from 'modules/room/pages/RoomPage/components/ShareBar/constants';

/** What `useCopy()` gives. */
export interface UseCopyReturn {
  status: CopyStatus;
  /** Copies the text; does nothing while a copy is running. */
  copy: () => Promise<void>;
}

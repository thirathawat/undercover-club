import { Vote } from 'lucide-react';
import * as locales from 'modules/room/locales/result';
import panel from 'modules/room/pages/RoomPage/styles/stagePanel.module.css';
import type { TieResultProps } from './types';

/**
 * Says that nobody was voted out and what comes next.
 * Props: {@link TieResultProps}.
 *
 * @example States
 * ```tsx
 * <TieResult isRunoffNext />
 * ```
 */
export default function TieResult({ isRunoffNext }: TieResultProps) {
  return (
    <>
      <span className={panel.symbol}>
        <Vote size={36} strokeWidth={1.5} aria-hidden="true" />
      </span>
      <h2 className={panel.title} tabIndex={-1}>
        {locales.TIE}
      </h2>
      <p className={panel.text}>
        {isRunoffNext ? locales.TIE_DESCRIPTION : locales.TIE_ENDED_DESCRIPTION}
      </p>
    </>
  );
}

import { Send } from 'lucide-react';
import { useState, type SyntheticEvent } from 'react';
import Button from 'common/components/Button';
import { RequestType } from 'modules/connection/constants';
import { useRoomContext } from 'modules/room/contexts/RoomContext';
import AnswerField from 'modules/room/pages/RoomPage/components/StageView/components/AnswerField';
import * as locales from 'modules/room/locales/clue';
import panel from 'modules/room/pages/RoomPage/styles/stagePanel.module.css';

/**
 * Lets the speaker type a clue.
 *
 * The text stays when sending fails.
 *
 * @example States
 * ```tsx
 * <ClueForm />
 * ```
 */
export default function ClueForm() {
  const { isDisabled, sendCommand } = useRoomContext();
  const [draft, setDraft] = useState('');
  const clue = draft.trim();

  /** Sends the typed clue without reloading the page. */
  const handleSubmit = (event: SyntheticEvent) => {
    event.preventDefault();
    sendCommand({ type: RequestType.GiveClue, text: clue });
  };

  return (
    <form className={panel.form} onSubmit={handleSubmit}>
      <AnswerField
        label={locales.LABEL}
        placeholder={locales.PLACEHOLDER}
        value={draft}
        isDisabled={isDisabled}
        onChange={setDraft}
      />
      <Button
        className={`${panel.action} ${panel.spaced}`}
        type="submit"
        disabled={isDisabled || !clue}
      >
        <Send size={18} aria-hidden="true" /> {locales.SUBMIT}
      </Button>
      <p className={`${panel.text} ${panel.footnote}`}>{locales.NOTE}</p>
    </form>
  );
}

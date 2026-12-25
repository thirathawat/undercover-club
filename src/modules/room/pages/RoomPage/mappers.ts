import { Category, Phase } from 'modules/connection/constants';
import * as locales from 'modules/room/locales/room';
import { RoomView } from './constants';

export const PHASE_TEXT_MAPPER: Record<Phase, string> = {
  [Phase.Lobby]: locales.LOBBY_PHASE,
  [Phase.Reveal]: locales.REVEAL_PHASE,
  [Phase.Clue]: locales.CLUE_PHASE,
  [Phase.Vote]: locales.VOTE_PHASE,
  [Phase.Result]: locales.RESULT_PHASE,
  [Phase.Guess]: locales.GUESS_PHASE,
  [Phase.Finished]: locales.FINISHED_PHASE,
};

export const CATEGORY_TEXT_MAPPER: Record<Category, string> = {
  [Category.Mix]: locales.MIX,
  [Category.Food]: locales.FOOD,
  [Category.Places]: locales.PLACES,
  [Category.Things]: locales.THINGS,
};

/** Element IDs, which tie each navigation button to the view it opens. */
export const VIEW_ID_MAPPER: Record<RoomView, string> = {
  [RoomView.Play]: 'play-view',
  [RoomView.History]: 'history-view',
  [RoomView.People]: 'people-view',
};

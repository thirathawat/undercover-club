import * as locales from 'modules/rules/locales';
import type { RuleSectionProps } from './components/RuleSection/types';

/** In the order a game is played. */
export const RULE_SECTIONS: readonly RuleSectionProps[] = [
  { title: locales.PLAYERS_TITLE, paragraphs: [locales.PLAYERS_TEXT] },
  { title: locales.SECRET_TITLE, paragraphs: [locales.SECRET_TEXT] },
  { title: locales.CLUE_TITLE, paragraphs: [locales.CLUE_TEXT] },
  { title: locales.VOTE_TITLE, paragraphs: [locales.VOTE_TEXT] },
  {
    title: locales.WINNER_TITLE,
    paragraphs: [
      locales.CIVILIAN_WIN_TEXT,
      locales.INFILTRATOR_WIN_TEXT,
      locales.WHITE_GUY_WIN_TEXT,
    ],
  },
];

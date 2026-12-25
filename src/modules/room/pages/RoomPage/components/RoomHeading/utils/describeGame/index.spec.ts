import { describe, expect, it } from 'vitest';
import buildRoom from 'testUtils/buildRoom';
import describeGame from '.';

describe('describeGame()', () => {
  it.each`
    game | round | text
    ${0} | ${0}  | ${'ชวนเพื่อนเข้าห้องเดียวกัน'}
    ${2} | ${0}  | ${'เกม 2'}
    ${2} | ${3}  | ${'เกม 2 · รอบ 3'}
  `(
    'should say "$text" in game $game, round $round',
    ({ game, round, text }) => {
      expect(describeGame(buildRoom({ game, round }))).toBe(text);
    },
  );
});

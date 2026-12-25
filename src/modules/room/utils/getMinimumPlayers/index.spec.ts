import { describe, expect, it } from 'vitest';

import { Category } from 'modules/connection/constants';
import getMinimumPlayers from '.';

describe('getMinimumPlayers()', () => {
  it.each`
    undercovers | whiteGuys | minimum
    ${1}        | ${0}      | ${3}
    ${1}        | ${1}      | ${5}
    ${3}        | ${1}      | ${9}
  `(
    'should be $minimum for $undercovers Undercover and $whiteGuys White Guy',
    ({ undercovers, whiteGuys, minimum }) => {
      expect(
        getMinimumPlayers({ category: Category.Mix, undercovers, whiteGuys }),
      ).toBe(minimum);
    },
  );
});

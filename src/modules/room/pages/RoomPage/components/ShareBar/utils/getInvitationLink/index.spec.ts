import { describe, expect, it } from 'vitest';
import getInvitationLink from '.';

describe('getInvitationLink()', () => {
  it('should link to the root of this site with the room code', () => {
    window.history.replaceState({}, '', '/play?lang=th');

    expect(getInvitationLink('ABC234')).toBe(
      'http://localhost:3000/?room=ABC234',
    );
  });
});

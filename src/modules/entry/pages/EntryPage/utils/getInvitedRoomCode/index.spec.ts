import { describe, expect, it } from 'vitest';
import getInvitedRoomCode from '.';

describe('getInvitedRoomCode()', () => {
  it('should return the code of the invitation in capitals', () => {
    window.history.replaceState({}, '', '/?room=abc234');

    expect(getInvitedRoomCode()).toBe('ABC234');
  });

  it('should return undefined without an invitation', () => {
    window.history.replaceState({}, '', '/?lang=th');

    expect(getInvitedRoomCode()).toBeUndefined();
  });
});

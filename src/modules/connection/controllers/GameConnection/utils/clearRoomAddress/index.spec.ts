import { describe, expect, it } from 'vitest';
import clearRoomAddress from '.';

describe('clearRoomAddress()', () => {
  it('should take the room out of the address and keep the rest', () => {
    window.history.replaceState({}, '', '/play?lang=th&room=ABC234');

    clearRoomAddress();

    expect(window.location.pathname).toBe('/play');
    expect(window.location.search).toBe('?lang=th');
  });
});

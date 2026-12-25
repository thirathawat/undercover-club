import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { SetSessionStorageItemParams } from 'common/utils/setSessionStorageItem/types';

describe('rememberSeat()', async () => {
  const MOCK_SESSION = { code: 'ABC234', playerId: 'p1', token: 'secret' };

  const setSessionStorageItemSpy =
    vi.fn<(params: SetSessionStorageItemParams) => boolean>();
  vi.doMock('common/utils/setSessionStorageItem', () => ({
    default: setSessionStorageItemSpy,
  }));

  const { default: rememberSeat } = await import('.');

  beforeEach(() => {
    window.history.replaceState({}, '', '/play?lang=th');
    setSessionStorageItemSpy.mockReturnValue(true);
  });

  it('should save the seat and say so', () => {
    expect(rememberSeat(MOCK_SESSION)).toBe(true);

    expect(setSessionStorageItemSpy).toHaveBeenCalledExactlyOnceWith({
      key: 'undercover-club:connection.seat',
      value: '{"code":"ABC234","playerId":"p1","token":"secret"}',
    });
  });

  it('should put the room in the address beside what was there', () => {
    rememberSeat(MOCK_SESSION);

    expect(window.location.pathname).toBe('/play');
    expect(window.location.search).toBe('?lang=th&room=ABC234');
  });

  it('should return false and still invite when storage is refused', () => {
    setSessionStorageItemSpy.mockReturnValue(false);

    expect(rememberSeat(MOCK_SESSION)).toBe(false);
    expect(window.location.search).toBe('?lang=th&room=ABC234');
  });
});

import { describe, expect, it, vi } from 'vitest';

describe('forgetSeat()', async () => {
  const removeSessionStorageItemSpy = vi.fn<(key: string) => void>();
  vi.doMock('common/utils/removeSessionStorageItem', () => ({
    default: removeSessionStorageItemSpy,
  }));

  const { default: forgetSeat } = await import('.');

  it('should remove the saved seat', () => {
    forgetSeat();

    expect(removeSessionStorageItemSpy).toHaveBeenCalledExactlyOnceWith(
      'undercover-club:connection.seat',
    );
  });

  it('should leave an invitation in the address', () => {
    window.history.replaceState({}, '', '/?room=ABC234');

    forgetSeat();

    expect(window.location.search).toBe('?room=ABC234');
  });
});

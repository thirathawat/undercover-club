import { beforeEach, describe, expect, it, vi } from 'vitest';

describe('setSessionStorageItem()', async () => {
  const { default: setSessionStorageItem } = await import('.');

  beforeEach(() => sessionStorage.clear());

  it('should save the text and report success', () => {
    expect(setSessionStorageItem({ key: 'seat', value: 'saved' })).toBe(true);
    expect(sessionStorage.getItem('seat')).toBe('saved');
  });

  it('should report failure for a browser that refuses storage', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('full', 'QuotaExceededError');
    });

    expect(setSessionStorageItem({ key: 'seat', value: 'saved' })).toBe(false);
  });
});

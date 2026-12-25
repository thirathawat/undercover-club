import { beforeEach, describe, expect, it, vi } from 'vitest';

describe('getSessionStorageItem()', async () => {
  const { default: getSessionStorageItem } = await import('.');

  beforeEach(() => sessionStorage.clear());

  it.each`
    saved
    ${'{"code":"ABC234"}'}
    ${''}
  `('should return the saved text "$saved"', ({ saved }) => {
    sessionStorage.setItem('seat', saved);

    expect(getSessionStorageItem('seat')).toBe(saved);
  });

  it('should return undefined for a key with nothing saved', () => {
    expect(getSessionStorageItem('seat')).toBeUndefined();
  });

  it('should return undefined for a browser that refuses storage', () => {
    sessionStorage.setItem('seat', 'saved');
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new DOMException('denied', 'SecurityError');
    });

    expect(getSessionStorageItem('seat')).toBeUndefined();
  });
});

import { beforeEach, describe, expect, it, vi } from 'vitest';

describe('removeSessionStorageItem()', async () => {
  const { default: removeSessionStorageItem } = await import('.');

  beforeEach(() => sessionStorage.clear());

  it('should remove only the text of the key', () => {
    sessionStorage.setItem('seat', 'saved');
    sessionStorage.setItem('other', 'kept');

    removeSessionStorageItem('seat');

    expect(sessionStorage.getItem('seat')).toBeNull();
    expect(sessionStorage.getItem('other')).toBe('kept');
  });

  it('should not throw for a browser that refuses storage', () => {
    const removeItemSpy = vi
      .spyOn(Storage.prototype, 'removeItem')
      .mockImplementation(() => {
        throw new DOMException('denied', 'SecurityError');
      });

    expect(() => removeSessionStorageItem('seat')).not.toThrow();
    expect(removeItemSpy).toHaveBeenCalledExactlyOnceWith('seat');
  });
});

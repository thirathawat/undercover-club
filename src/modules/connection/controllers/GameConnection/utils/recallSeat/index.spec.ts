import { describe, expect, it, vi } from 'vitest';

describe('recallSeat()', async () => {
  const MOCK_SESSION = { code: 'ABC234', playerId: 'p1', token: 'secret' };

  const getSessionStorageItemSpy = vi.fn<(key: string) => string | undefined>();
  const parseJsonSpy = vi.fn<(text: string) => unknown>();
  vi.doMock('./utils/getSessionStorageItem', () => ({
    default: getSessionStorageItemSpy,
  }));
  vi.doMock(
    'modules/connection/controllers/GameConnection/utils/parseJson',
    () => ({
      default: parseJsonSpy,
    }),
  );

  const { default: recallSeat } = await import('.');

  const recall = (saved: string | undefined, parsed: unknown) => {
    getSessionStorageItemSpy.mockReturnValue(saved);
    parseJsonSpy.mockReturnValue(parsed);
    return recallSeat();
  };

  it('should return the saved seat', () => {
    expect(recall('saved text', MOCK_SESSION)).toEqual(MOCK_SESSION);

    expect(getSessionStorageItemSpy).toHaveBeenCalledExactlyOnceWith(
      'undercover-club:connection.seat',
    );
    expect(parseJsonSpy).toHaveBeenCalledExactlyOnceWith('saved text');
  });

  it('should return undefined when nothing is saved', () => {
    expect(recall(undefined, undefined)).toBeUndefined();

    expect(parseJsonSpy).toHaveBeenCalledExactlyOnceWith('');
  });

  it('should ignore a damaged seat', () => {
    expect(recall('{"code":5}', { code: 5 })).toBeUndefined();
  });
});

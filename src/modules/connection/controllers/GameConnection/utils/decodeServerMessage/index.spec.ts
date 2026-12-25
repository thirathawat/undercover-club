import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it, vi } from 'vitest';

describe('decodeServerMessage()', async () => {
  const MOCK_MESSAGES = 'internal/protocol/testdata/messages';
  const MOCK_FILES = readdirSync(MOCK_MESSAGES);

  const readMessage = (name: string): string =>
    readFileSync(`${MOCK_MESSAGES}/${name}.json`, 'utf8');
  const parseJsonSpy = vi.fn<(text: string) => unknown>();
  vi.doMock(
    'modules/connection/controllers/GameConnection/utils/parseJson',
    () => ({
      default: parseJsonSpy,
    }),
  );

  const { default: decodeServerMessage } = await import('.');

  const decode = (value: unknown) => {
    parseJsonSpy.mockReturnValue(value);
    return decodeServerMessage('text');
  };

  it('should have samples of the messages the server can send', () => {
    expect(MOCK_FILES.length).toBeGreaterThan(10);
  });

  it.each(MOCK_FILES)('should understand %s completely', (file) => {
    const text = readFileSync(`${MOCK_MESSAGES}/${file}`, 'utf8');
    parseJsonSpy.mockReturnValue(JSON.parse(text));

    expect(decodeServerMessage(text)).toEqual(JSON.parse(text));
    expect(parseJsonSpy).toHaveBeenCalledExactlyOnceWith(text);
  });

  it('should drop fields added by a newer server', () => {
    const message = { ...JSON.parse(readMessage('reply-done')), mood: 'happy' };

    expect(decode(message)).toStrictEqual({
      type: 'reply',
      id: '2',
      ok: true,
    });
    expect(parseJsonSpy).toHaveBeenCalledExactlyOnceWith('text');
  });

  it('should turn a refusal it does not know into the unexpected one', () => {
    const message = {
      type: 'reply',
      id: '3',
      ok: false,
      error: { code: 'NEW_RULE' },
    };

    expect(decode(message)).toEqual({
      ...message,
      error: { code: 'UNEXPECTED' },
    });
  });

  it.each([
    ['text that is not JSON', undefined],
    ['an unknown message', { type: 'chat' }],
    ['an unknown removal reason', { type: 'removed', reason: 'bored' }],
    ['a room without its players', { type: 'state', room: { code: 'ABC234' } }],
    [
      'an unknown stage',
      JSON.parse(
        readMessage('state-lobby').replace('"lobby"', '"intermission"'),
      ),
    ],
    [
      'a viewer who has no seat in the room',
      JSON.parse(
        readMessage('state-lobby').replace(
          /"self": \{\s*"id": "p1"/,
          '"self": { "id": "p9"',
        ),
      ),
    ],
    [
      'a negative count',
      JSON.parse(
        readMessage('state-lobby').replace('"round": 0', '"round": -1'),
      ),
    ],
  ])('should reject %s', (_, value) => {
    expect(decode(value)).toBeUndefined();
  });
});

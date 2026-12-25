import { describe, expect, it } from 'vitest';
import { Phase, Role } from 'modules/connection/constants';
import type { Player, Stage } from 'modules/connection/types';
import buildPlayer from 'testUtils/buildPlayer';
import buildRoom from 'testUtils/buildRoom';
import getPlayerStatus from '.';

describe('getPlayerStatus()', () => {
  const MOCK_LOBBY: Stage = { phase: Phase.Lobby };
  const MOCK_REVEAL: Stage = { phase: Phase.Reveal };
  const MOCK_CLUE: Stage = { phase: Phase.Clue, speakerId: 'b' };

  it.each<[string, string, Stage, Partial<Player>]>([
    ['the host', 'เจ้าของห้อง', MOCK_LOBBY, { id: 'a' }],
    ['a guest', 'อยู่ในวง', MOCK_LOBBY, {}],
    ['a disconnected player', 'หลุดการเชื่อมต่อ', MOCK_CLUE, { connected: false }],
    ['the speaker', 'กำลังให้คำใบ้', MOCK_CLUE, {}],
    ['a listener', 'อยู่ในวง', MOCK_CLUE, { id: 'c' }],
    ['a reader', 'กำลังดูคำลับ', MOCK_REVEAL, {}],
    ['a ready player', 'พร้อมแล้ว', MOCK_REVEAL, { ready: true }],
    [
      'a revealed role before anything else',
      'Undercover',
      MOCK_CLUE,
      { alive: false, connected: false, role: Role.Undercover },
    ],
  ])('should describe %s', (_case, text, stage, changes) => {
    const player = buildPlayer({ id: 'b', ...changes });

    expect(getPlayerStatus({ room: buildRoom({ stage }), player })).toBe(text);
  });
});

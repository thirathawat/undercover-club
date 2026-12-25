import { describe, expect, it } from 'vitest';
import buildPlayer from '.';

describe('buildPlayer()', () => {
  it('should return a connected, living player named after the ID', () => {
    expect(buildPlayer({ id: 'b' })).toEqual({
      id: 'b',
      name: 'ชื่อ-b',
      avatar: 0,
      connected: true,
      alive: true,
      ready: false,
    });
  });

  it('should let the given fields win over the defaults', () => {
    expect(
      buildPlayer({ id: 'b', name: 'ต้น', connected: false, ready: true }),
    ).toEqual({
      id: 'b',
      name: 'ต้น',
      avatar: 0,
      connected: false,
      alive: true,
      ready: true,
    });
  });
});

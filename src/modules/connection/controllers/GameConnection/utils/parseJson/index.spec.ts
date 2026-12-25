import { describe, expect, it } from 'vitest';
import parseJson from '.';

describe('parseJson()', () => {
  it('should return the value of a JSON text', () => {
    expect(parseJson('{"code":"ABC234"}')).toEqual({ code: 'ABC234' });
  });

  it('should return undefined for a malformed text', () => {
    expect(parseJson('{')).toBeUndefined();
  });

  it('should return undefined for an empty text', () => {
    expect(parseJson('')).toBeUndefined();
  });
});

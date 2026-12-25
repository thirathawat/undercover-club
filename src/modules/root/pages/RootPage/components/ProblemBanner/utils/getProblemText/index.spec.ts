import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { LocalProblemCode, RefusalCode } from 'modules/connection/constants';
import getProblemText from '.';

describe('getProblemText()', () => {
  const readCodesOfServer = (): string[] => {
    const sources = readdirSync('internal', {
      recursive: true,
      encoding: 'utf8',
    })
      .filter((name) => name.endsWith('.go') && !name.endsWith('_test.go'))
      .map((name) => readFileSync(`internal/${name}`, 'utf8'));
    const matches = sources.join('\n').matchAll(/Code(?::| =) "([A-Z_]+)"/g);
    return [...new Set(Array.from(matches, (match) => match[1] ?? ''))].sort();
  };

  it('should know exactly the refusals in the server source', () => {
    expect(Object.values<string>(RefusalCode).sort()).toEqual(
      readCodesOfServer(),
    );
  });

  it('should have its own text for every refusal and local problem', () => {
    const codes = [
      ...Object.values(RefusalCode),
      ...Object.values(LocalProblemCode),
    ];

    const texts = codes.map((code) => getProblemText({ code, limit: 5 }));

    for (const text of texts) {
      expect(text).toMatch(/[ก-๙]/);
    }
    expect(new Set(texts).size).toBe(codes.length);
  });

  it('should return the fixed text of a plain problem', () => {
    expect(getProblemText({ code: RefusalCode.HostOnly })).toBe(
      'เฉพาะเจ้าของห้องเท่านั้น',
    );
  });

  it('should not promise a room when a request is sent offline', () => {
    expect(getProblemText({ code: LocalProblemCode.Offline })).toBe(
      'การเชื่อมต่อหลุด กำลังเชื่อมต่อใหม่',
    );
  });

  it('should put the longest length in the text length refusal', () => {
    expect(getProblemText({ code: RefusalCode.TextLength, limit: 80 })).toBe(
      'ข้อความต้องมี 1–80 ตัวอักษร',
    );
  });

  it('should put the fewest players in the not enough players refusal', () => {
    expect(
      getProblemText({ code: RefusalCode.NotEnoughPlayers, limit: 5 }),
    ).toBe('ต้องมีผู้เล่นอย่างน้อย 5 คน เพื่อให้พลเมืองเป็นฝ่ายข้างมาก');
  });

  it('should count a missing limit as zero', () => {
    expect(getProblemText({ code: RefusalCode.TextLength })).toBe(
      'ข้อความต้องมี 1–0 ตัวอักษร',
    );
  });
});

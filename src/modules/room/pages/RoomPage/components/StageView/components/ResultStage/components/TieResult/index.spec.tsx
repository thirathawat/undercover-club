import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import TieResult from '.';

describe('<TieResult />', () => {
  describe('normal behavior', () => {
    describe('display', () => {
      it('should say that nobody is out', () => {
        render(<TieResult isRunoffNext />);

        expect(
          screen
            .getByRole('heading', { name: 'คะแนนเสมอกัน' })
            .getAttribute('tabindex'),
        ).toBe('-1');
        expect(
          screen.getByText('ยังไม่มีใครออก โหวตใหม่เฉพาะคนที่คะแนนสูงสุด'),
        ).toBeInstanceOf(HTMLElement);
      });
    });
  });

  describe('isRunoffNext = false', () => {
    describe('display', () => {
      it('should not promise a runoff', () => {
        render(<TieResult isRunoffNext={false} />);

        expect(
          screen.getByText('คนที่คะแนนเสมอเหลือไม่ถึงสองคน จึงเริ่มรอบถัดไปได้เลย'),
        ).toBeInstanceOf(HTMLElement);
      });
    });
  });
});

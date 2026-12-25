import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import EntryIntro from '.';

describe('<EntryIntro />', () => {
  describe('normal behavior', () => {
    describe('display', () => {
      it('should say what the game is about', () => {
        const { container } = render(<EntryIntro />);

        expect(screen.getByRole('heading', { level: 1 }).textContent).toBe(
          'ใครในวง…ได้คำไม่เหมือนเพื่อน?',
        );
        expect(container.textContent).toContain(
          'นั่งล้อมวง คุยกันให้เต็มที่ให้คำใบ้พาเราไปจับ Undercover',
        );
        expect(container.textContent).toContain('3 คนขึ้นไป · ใช้มือถือคนละเครื่อง');
      });

      it('should let the title take the focus', () => {
        render(<EntryIntro />);
        const title = screen.getByRole('heading', { level: 1 });

        title.focus();

        expect(document.activeElement).toBe(title);
      });
    });
  });
});

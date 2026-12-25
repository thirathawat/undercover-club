import { render, screen } from '@testing-library/react';
import type { ReactNode } from 'react';
import { describe, expect, it, vi } from 'vitest';

describe('<ReturningPage />', async () => {
  const WaitingDotsSpy = vi.fn<() => ReactNode>(() => null);
  vi.doMock('./components/WaitingDots', () => ({
    default: WaitingDotsSpy,
  }));

  const { default: ReturningPage } = await import('.');

  describe('normal behavior', () => {
    describe('display', () => {
      it('should say that the player is going back to the room', () => {
        render(<ReturningPage />);

        expect(screen.getByRole('heading', { level: 1 }).textContent).toBe(
          'กำลังกลับเข้าวงเดิม',
        );
        expect(screen.getByText('รอสักครู่ เรากำลังดึงสถานะล่าสุด')).toBeInstanceOf(
          HTMLParagraphElement,
        );
        expect(WaitingDotsSpy).toHaveBeenCalledExactlyOnceWith({}, undefined);
      });
    });
  });
});

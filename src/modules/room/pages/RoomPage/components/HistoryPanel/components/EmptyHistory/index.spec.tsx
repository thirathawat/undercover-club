import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import type { ButtonProps } from 'common/components/Button/types';

describe('<EmptyHistory />', async () => {
  const onShowAllSpy = vi.fn();
  const ButtonSpy = vi.fn((props: ButtonProps) => <>{props.children}</>);
  vi.doMock('common/components/Button', () => ({ default: ButtonSpy }));

  const { default: EmptyHistory } = await import('.');

  describe('normal behavior', () => {
    describe('display', () => {
      it('should say that clues will appear', () => {
        render(<EmptyHistory isFiltered={false} onShowAll={onShowAllSpy} />);

        expect(
          screen.getByRole('heading', { name: 'คำใบ้แรกกำลังจะมา' }),
        ).toBeInstanceOf(HTMLElement);
        expect(ButtonSpy).not.toHaveBeenCalled();
      });
    });
  });

  describe('filters hide every clue', () => {
    describe('display', () => {
      it('should say that nothing matches', () => {
        render(<EmptyHistory onShowAll={onShowAllSpy} isFiltered />);

        expect(
          screen.getByRole('heading', { name: 'ไม่พบคำใบ้ที่เลือก' }),
        ).toBeInstanceOf(HTMLElement);
      });

      it('should offer a button that shows every clue', () => {
        render(<EmptyHistory onShowAll={onShowAllSpy} isFiltered />);

        expect(ButtonSpy).toHaveBeenCalledExactlyOnceWith(
          {
            variant: 'secondary',
            onClick: onShowAllSpy,
            children: 'ดูคำใบ้ทั้งหมด',
          },
          undefined,
        );
      });
    });
  });
});

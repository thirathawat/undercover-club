import { act, render, screen } from '@testing-library/react';
import type { ReactNode, RefObject } from 'react';
import { describe, expect, it, vi } from 'vitest';
import type { BannerProps } from 'common/components/Banner/types';
import type { IconButtonProps } from 'common/components/IconButton/types';
import { RefusalCode } from 'modules/connection/constants';
import type { Problem } from 'modules/connection/types';

describe('<ProblemBanner />', async () => {
  // NOTE: The click handler takes no event here, so a spec can call it bare.
  type IconButtonSpyProps = Omit<IconButtonProps, 'onClick'> & {
    onClick?: () => void;
  };

  const MOCK_PROBLEM = { code: RefusalCode.NameTaken };
  const MOCK_BANNER_REF: RefObject<HTMLDivElement | null> = { current: null };

  const onDismissSpy = vi.fn();
  const getProblemTextSpy = vi.fn<(problem: Problem) => string>(
    () => 'คำอธิบาย',
  );
  const BannerSpy = vi.fn<(props: BannerProps) => ReactNode>(({ children }) => (
    <>{children}</>
  ));
  const IconButtonSpy = vi.fn<(props: IconButtonSpyProps) => ReactNode>(
    () => null,
  );

  vi.doMock('./utils/getProblemText', () => ({
    default: getProblemTextSpy,
  }));
  vi.doMock('common/components/Banner', () => ({ default: BannerSpy }));
  vi.doMock('common/components/IconButton', () => ({ default: IconButtonSpy }));

  const { default: ProblemBanner } = await import('.');

  const defaultProps = { problem: MOCK_PROBLEM, onDismiss: onDismissSpy };

  describe('normal behavior', () => {
    describe('display', () => {
      it('should explain the problem', () => {
        render(<ProblemBanner {...defaultProps} />);

        expect(getProblemTextSpy).toHaveBeenCalledExactlyOnceWith(MOCK_PROBLEM);
        expect(screen.getByText('คำอธิบาย')).toBeInstanceOf(HTMLSpanElement);
      });

      it('should show an error banner that can take the focus', () => {
        render(
          <ProblemBanner
            {...defaultProps}
            className="extra"
            ref={MOCK_BANNER_REF}
          />,
        );

        expect(BannerSpy).toHaveBeenCalledExactlyOnceWith(
          {
            className: 'extra',
            ref: MOCK_BANNER_REF,
            tone: 'error',
            tabIndex: -1,
            children: expect.anything(),
          },
          undefined,
        );
        expect(BannerSpy.mock.lastCall?.[0].ref).toBe(MOCK_BANNER_REF);
      });

      it('should name the dismiss button', () => {
        render(<ProblemBanner {...defaultProps} />);

        expect(IconButtonSpy).toHaveBeenCalledExactlyOnceWith(
          {
            'aria-label': 'ปิดข้อความแจ้งเตือน',
            onClick: onDismissSpy,
            children: expect.anything(),
          },
          undefined,
        );
      });
    });

    describe('event', () => {
      it('should call onDismiss() when the dismiss button calls onClick()', () => {
        render(<ProblemBanner {...defaultProps} />);
        expect(onDismissSpy).not.toHaveBeenCalled();

        act(() => {
          IconButtonSpy.mock.lastCall?.[0].onClick?.();
        });

        expect(onDismissSpy).toHaveBeenCalledExactlyOnceWith();
      });
    });
  });
});

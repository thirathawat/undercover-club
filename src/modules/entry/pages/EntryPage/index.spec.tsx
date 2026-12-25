import { render, screen } from '@testing-library/react';
import { createRef } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { EntryCardProps } from './components/EntryCard/types';
import type { EntryPageProps } from './types';

describe('<EntryPage />', async () => {
  const pageRef = createRef<HTMLDivElement>();
  const usePageTitleFocusSpy = vi.fn<(isEnabled: boolean) => typeof pageRef>(
    () => pageRef,
  );
  const getInvitedRoomCodeSpy = vi.fn<() => string | undefined>();
  const EntryCardSpy = vi.fn<(props: EntryCardProps) => null>(() => null);
  const EntryIntroSpy = vi.fn<() => null>(() => null);
  vi.doMock('common/hooks/usePageTitleFocus', () => ({
    default: usePageTitleFocusSpy,
  }));
  vi.doMock('./utils/getInvitedRoomCode', () => ({
    default: getInvitedRoomCodeSpy,
  }));
  vi.doMock('./components/EntryCard', () => ({
    default: EntryCardSpy,
  }));
  vi.doMock('./components/EntryIntro', () => ({
    default: EntryIntroSpy,
  }));

  const { default: EntryPage } = await import('.');

  const onEnterSpy = vi.fn<EntryPageProps['onEnter']>();
  const defaultProps: EntryPageProps = {
    isOnline: true,
    isBusy: false,
    shouldFocusTitle: false,
    onEnter: onEnterSpy,
  };

  beforeEach(() => {
    getInvitedRoomCodeSpy.mockReturnValue(undefined);
  });

  describe('normal behavior', () => {
    describe('display', () => {
      it('should render the intro, the entry card and the footnote', () => {
        render(<EntryPage {...defaultProps} />);

        expect(EntryIntroSpy).toHaveBeenCalledExactlyOnceWith({}, undefined);
        expect(getInvitedRoomCodeSpy).toHaveBeenCalledExactlyOnceWith();
        expect(EntryCardSpy).toHaveBeenCalledExactlyOnceWith(
          {
            invitedCode: undefined,
            isOnline: true,
            isBusy: false,
            onEnter: onEnterSpy,
          },
          undefined,
        );
        expect(screen.getByText('พูดคุยกันต่อหน้า · พิมพ์คำใบ้ไว้ย้อนดู')).toBeInstanceOf(
          HTMLElement,
        );
      });

      it('should leave the focus alone and give the focus hook the page', () => {
        const { container } = render(<EntryPage {...defaultProps} />);

        expect(usePageTitleFocusSpy).toHaveBeenCalledExactlyOnceWith(false);
        expect(pageRef.current).toBe(container.firstChild);
      });
    });
  });

  describe('offline with a running request', () => {
    describe('display', () => {
      it('should tell the entry card', () => {
        render(<EntryPage {...defaultProps} isOnline={false} isBusy />);

        expect(EntryCardSpy).toHaveBeenCalledExactlyOnceWith(
          {
            invitedCode: undefined,
            isOnline: false,
            isBusy: true,
            onEnter: onEnterSpy,
          },
          undefined,
        );
      });
    });
  });

  describe('the player came from another page', () => {
    describe('display', () => {
      it('should ask to focus the title', () => {
        render(<EntryPage {...defaultProps} shouldFocusTitle />);

        expect(usePageTitleFocusSpy).toHaveBeenCalledExactlyOnceWith(true);
      });
    });
  });

  describe('an invitation link was opened', () => {
    beforeEach(() => {
      getInvitedRoomCodeSpy.mockReturnValue('ABC234');
    });

    describe('display', () => {
      it('should give the room code to the entry card', () => {
        render(<EntryPage {...defaultProps} />);

        expect(EntryCardSpy).toHaveBeenCalledExactlyOnceWith(
          {
            invitedCode: 'ABC234',
            isOnline: true,
            isBusy: false,
            onEnter: onEnterSpy,
          },
          undefined,
        );
      });
    });
  });
});

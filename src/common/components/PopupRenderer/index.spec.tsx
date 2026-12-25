import { render } from '@testing-library/react';
import type { ReactNode } from 'react';
import { describe, expect, it, vi } from 'vitest';
import PopupContext from 'common/contexts/PopupContext';
import type {
  OpenPopup,
  PopupContextValue,
} from 'common/contexts/PopupContext/types';

describe('<PopupRenderer />', async () => {
  const MOCK_POPUP = { popupKey: 'greeting', componentProps: { name: 'ต้น' } };
  const MOCK_OTHER_POPUP = { popupKey: 'other', componentProps: {} };

  const openPopupSpy = vi.fn<PopupContextValue['openPopup']>();
  const closePopupSpy = vi.fn<PopupContextValue['closePopup']>();
  const PopupSpy = vi.fn<(props: object) => ReactNode>(() => <p>ป๊อปอัป</p>);

  const { default: PopupRenderer } = await import('.');

  const defaultProps = { popupKey: 'greeting', Component: PopupSpy };

  const renderWith = (popup?: OpenPopup) => {
    const tree = (current?: OpenPopup) => (
      <PopupContext
        value={{
          openPopup: openPopupSpy,
          closePopup: closePopupSpy,
          popup: current,
        }}
      >
        <PopupRenderer {...defaultProps} />
      </PopupContext>
    );
    const rendered = render(tree(popup));
    return {
      ...rendered,
      changePopup: (next?: OpenPopup) => rendered.rerender(tree(next)),
    };
  };

  describe('normal behavior', () => {
    describe('display', () => {
      it('should show the component with the props of its popup', () => {
        renderWith(MOCK_POPUP);

        expect(PopupSpy).toHaveBeenCalledExactlyOnceWith(
          { name: 'ต้น' },
          undefined,
        );
      });
    });

    describe('event', () => {
      it('should remove the component when the popup is closed', () => {
        const { changePopup, container } = renderWith(MOCK_POPUP);

        changePopup();

        expect(container.childElementCount).toBe(0);
        expect(PopupSpy).toHaveBeenCalledExactlyOnceWith(
          { name: 'ต้น' },
          undefined,
        );
        expect(closePopupSpy).not.toHaveBeenCalled();
      });

      it('should close its popup when unmounted so that it does not come back', () => {
        const { unmount } = renderWith(MOCK_POPUP);
        expect(closePopupSpy).not.toHaveBeenCalled();

        unmount();

        expect(closePopupSpy).toHaveBeenCalledExactlyOnceWith('greeting');
        expect(openPopupSpy).not.toHaveBeenCalled();
      });
    });
  });

  describe('no popup is open', () => {
    describe('display', () => {
      it('should show nothing', () => {
        renderWith();

        expect(PopupSpy).not.toHaveBeenCalled();
      });
    });
  });

  describe('another popup is open', () => {
    describe('display', () => {
      it('should show nothing', () => {
        renderWith(MOCK_OTHER_POPUP);

        expect(PopupSpy).not.toHaveBeenCalled();
      });
    });
  });
});

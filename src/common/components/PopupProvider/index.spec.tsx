import { act, render, renderHook, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { usePopupContext } from 'common/contexts/PopupContext';

describe('<PopupProvider />', async () => {
  const MOCK_POPUP = { popupKey: 'first', componentProps: { name: 'หนึ่ง' } };
  const MOCK_OTHER_POPUP = { popupKey: 'second', componentProps: {} };

  const { default: PopupProvider } = await import('.');

  const renderPopupContext = () =>
    renderHook(() => usePopupContext(), { wrapper: PopupProvider });

  describe('normal behavior', () => {
    describe('display', () => {
      it('should show its children', () => {
        render(<PopupProvider>เนื้อหา</PopupProvider>);

        expect(screen.getByText('เนื้อหา')).toBeInstanceOf(HTMLElement);
      });

      it('should have no open popup', () => {
        const { result } = renderPopupContext();

        expect(result.current.popup).toBeUndefined();
      });
    });

    describe('event', () => {
      it('should hold the popup when call openPopup()', () => {
        const { result } = renderPopupContext();

        act(() => result.current.openPopup(MOCK_POPUP));

        expect(result.current.popup).toBe(MOCK_POPUP);
      });

      it('should keep openPopup() and closePopup() stable when the popup changes', () => {
        const { result } = renderPopupContext();
        const { openPopup, closePopup } = result.current;

        act(() => result.current.openPopup(MOCK_POPUP));

        expect(result.current.openPopup).toBe(openPopup);
        expect(result.current.closePopup).toBe(closePopup);
      });
    });
  });

  describe('popup is open', () => {
    const renderOpenPopup = () => {
      const rendered = renderPopupContext();
      act(() => rendered.result.current.openPopup(MOCK_POPUP));
      return rendered;
    };

    describe('event', () => {
      it('should replace the open popup when call openPopup() again', () => {
        const { result } = renderOpenPopup();

        act(() => result.current.openPopup(MOCK_OTHER_POPUP));

        expect(result.current.popup).toBe(MOCK_OTHER_POPUP);
      });

      it('should hide the popup when call closePopup() with its key', () => {
        const { result } = renderOpenPopup();

        act(() => result.current.closePopup('first'));

        expect(result.current.popup).toBeUndefined();
      });

      it('should keep the popup when call closePopup() with another key', () => {
        const { result } = renderOpenPopup();

        act(() => result.current.closePopup('second'));

        expect(result.current.popup).toBe(MOCK_POPUP);
      });
    });
  });
});

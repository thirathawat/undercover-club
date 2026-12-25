import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { RoomView } from 'modules/room/pages/RoomPage/constants';
import useViewFocus from '.';
import type { UseViewFocusParams } from './types';

describe('useViewFocus()', () => {
  interface ExampleProps extends UseViewFocusParams {
    hasControl?: boolean;
    hasOutside?: boolean;
  }

  function Example({
    hasControl = true,
    hasOutside = true,
    ...params
  }: ExampleProps) {
    const viewsRef = useViewFocus(params);
    return (
      <>
        {hasOutside && <button type="button">outside</button>}
        <div ref={viewsRef}>
          <div data-panel={RoomView.Play}>
            <h2 tabIndex={-1}>game</h2>
            {hasControl && <button type="button">inside</button>}
          </div>
          <div data-panel={RoomView.History}>
            <h2 tabIndex={-1}>clues</h2>
          </div>
        </div>
      </>
    );
  }

  const defaultParams = { view: RoomView.Play, stageId: 'stage-1' };

  describe('first render', () => {
    it('should leave the focus alone', () => {
      render(<Example {...defaultParams} />);

      expect(document.activeElement).toBe(document.body);
    });
  });

  describe('view changed', () => {
    it('should focus the title of the new view', () => {
      const { rerender } = render(<Example {...defaultParams} />);

      rerender(<Example {...defaultParams} view={RoomView.History} />);

      expect(document.activeElement).toBe(screen.getByText('clues'));
    });
  });

  describe('focused control disappeared', () => {
    it('should focus the title', () => {
      const { rerender } = render(<Example {...defaultParams} />);
      screen.getByText('inside').focus();

      rerender(<Example {...defaultParams} hasControl={false} />);

      expect(document.activeElement).toBe(screen.getByText('game'));
    });
  });

  describe('control lost the focus just before it disappeared', () => {
    it('should focus the title', () => {
      const { rerender } = render(<Example {...defaultParams} />);
      screen.getByText('inside').focus();
      screen.getByText('inside').blur();

      rerender(<Example {...defaultParams} hasControl={false} />);

      expect(document.activeElement).toBe(screen.getByText('game'));
    });
  });

  describe('focused control was disabled before it disappeared', () => {
    it('should focus the title', async () => {
      const { rerender } = render(<Example {...defaultParams} />);
      const inside = screen.getByText<HTMLButtonElement>('inside');
      inside.focus();
      inside.disabled = true;
      inside.blur();
      await Promise.resolve();

      rerender(<Example {...defaultParams} hasControl={false} />);

      expect(document.activeElement).toBe(screen.getByText('game'));
    });
  });

  describe('control took the focus from another one before it disappeared', () => {
    it('should focus the title', async () => {
      const { rerender } = render(<Example {...defaultParams} />);
      screen.getByText('clues').focus();
      screen.getByText('inside').focus();
      await Promise.resolve();

      rerender(<Example {...defaultParams} hasControl={false} />);

      expect(document.activeElement).toBe(screen.getByText('game'));
    });
  });

  describe('control disappeared while the focus is elsewhere', () => {
    it('should not take it', () => {
      const { rerender } = render(<Example {...defaultParams} />);
      screen.getByText('inside').focus();
      screen.getByText('outside').focus();

      rerender(<Example {...defaultParams} hasControl={false} />);

      expect(document.activeElement).toBe(screen.getByText('outside'));
    });
  });

  describe('control disappeared after the player left it', () => {
    it('should leave the focus alone', async () => {
      const { rerender } = render(<Example {...defaultParams} />);
      screen.getByText('inside').focus();
      screen.getByText('inside').blur();
      await Promise.resolve();

      rerender(<Example {...defaultParams} hasControl={false} />);

      expect(document.activeElement).toBe(document.body);
    });
  });

  describe('focused control outside the views disappeared', () => {
    it('should leave the focus alone', () => {
      const { rerender } = render(<Example {...defaultParams} />);
      screen.getByText('outside').focus();

      rerender(<Example {...defaultParams} hasOutside={false} />);

      expect(document.activeElement).toBe(document.body);
    });
  });

  describe('control disappeared without ever having the focus', () => {
    it('should leave the focus alone', () => {
      const { rerender } = render(<Example {...defaultParams} />);

      rerender(<Example {...defaultParams} hasControl={false} />);

      expect(document.activeElement).toBe(document.body);
    });
  });

  describe('stage changed', () => {
    describe('nothing had the focus', () => {
      it('should focus the title', () => {
        const { rerender } = render(<Example {...defaultParams} />);

        rerender(<Example {...defaultParams} stageId="stage-2" />);

        expect(document.activeElement).toBe(screen.getByText('game'));
      });
    });

    describe('finished stage had the focus', () => {
      it('should focus the title', () => {
        const { rerender } = render(<Example {...defaultParams} />);
        screen.getByText('inside').focus();

        rerender(<Example {...defaultParams} stageId="stage-2" />);

        expect(document.activeElement).toBe(screen.getByText('game'));
      });
    });

    describe('focus is elsewhere', () => {
      it('should not take it', () => {
        const { rerender } = render(<Example {...defaultParams} />);
        screen.getByText('outside').focus();

        rerender(<Example {...defaultParams} stageId="stage-2" />);

        expect(document.activeElement).toBe(screen.getByText('outside'));
      });
    });

    describe('another view is open', () => {
      it('should not open the game over it', () => {
        const props = { ...defaultParams, view: RoomView.History };
        const { rerender } = render(<Example {...props} />);

        rerender(<Example {...props} stageId="stage-2" />);

        expect(document.activeElement).toBe(document.body);
      });
    });
  });
});

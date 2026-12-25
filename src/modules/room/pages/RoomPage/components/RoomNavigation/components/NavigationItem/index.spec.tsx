import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Users } from 'lucide-react';
import { describe, expect, it, vi } from 'vitest';
import { RoomView } from 'modules/room/pages/RoomPage/constants';
import NavigationItem from '.';

describe('<NavigationItem />', () => {
  const onSelectSpy = vi.fn();

  const defaultProps = {
    view: RoomView.People,
    icon: Users,
    label: 'ผู้เล่น',
    isCurrent: false,
    onSelect: onSelectSpy,
  };

  describe('normal behavior', () => {
    describe('display', () => {
      it('should show the label without a badge', () => {
        render(<NavigationItem {...defaultProps} />);

        const button = screen.getByRole('button', { name: 'ผู้เล่น' });
        expect(button.textContent).toBe('ผู้เล่น');
        expect(button.getAttribute('aria-current')).toBeNull();
        expect(button.getAttribute('aria-controls')).toBe('people-view');
      });
    });

    describe('event', () => {
      it('should call onSelect() with the view when clicked', async () => {
        render(<NavigationItem {...defaultProps} />);

        await userEvent.click(screen.getByRole('button'));

        expect(onSelectSpy).toHaveBeenCalledExactlyOnceWith('people');
      });
    });
  });

  describe('view is open', () => {
    describe('display', () => {
      it('should be marked as current', () => {
        render(<NavigationItem {...defaultProps} isCurrent />);

        expect(screen.getByRole('button').getAttribute('aria-current')).toBe(
          'page',
        );
      });
    });
  });

  describe('badge has a count', () => {
    describe('display', () => {
      it('should show the count but keep it out of the name', () => {
        render(<NavigationItem {...defaultProps} badge={3} />);

        expect(screen.getByText('3')).toBeInstanceOf(HTMLElement);
        expect(screen.getByRole('button', { name: 'ผู้เล่น' })).toBeInstanceOf(
          HTMLElement,
        );
      });
    });
  });
});

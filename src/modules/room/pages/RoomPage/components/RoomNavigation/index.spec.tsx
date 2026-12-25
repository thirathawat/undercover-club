import { render, screen } from '@testing-library/react';
import { Gamepad2, NotebookPen, Users } from 'lucide-react';
import { describe, expect, it, vi } from 'vitest';
import { RoomView } from 'modules/room/pages/RoomPage/constants';
import type { NavigationItemProps } from './components/NavigationItem/types';

describe('<RoomNavigation />', async () => {
  const onChangeSpy = vi.fn();
  const NavigationItemSpy = vi.fn<(props: NavigationItemProps) => null>(
    () => null,
  );
  vi.doMock('./components/NavigationItem', () => ({
    default: NavigationItemSpy,
  }));

  const { default: RoomNavigation } = await import('.');

  describe('normal behavior', () => {
    describe('display', () => {
      it('should offer the three views and mark the open one', () => {
        render(
          <RoomNavigation
            view={RoomView.History}
            clueCount={4}
            onChange={onChangeSpy}
          />,
        );

        expect(
          screen.getByRole('navigation', { name: 'มุมมองห้อง' }),
        ).toBeInstanceOf(HTMLElement);
        expect(NavigationItemSpy).toHaveBeenCalledTimes(3);
        expect(NavigationItemSpy).toHaveBeenNthCalledWith(
          1,
          {
            view: 'play',
            icon: Gamepad2,
            label: 'เกม',
            isCurrent: false,
            onSelect: onChangeSpy,
          },
          undefined,
        );
        expect(NavigationItemSpy).toHaveBeenNthCalledWith(
          2,
          {
            view: 'history',
            icon: NotebookPen,
            label: 'คำใบ้',
            badge: 4,
            isCurrent: true,
            onSelect: onChangeSpy,
          },
          undefined,
        );
        expect(NavigationItemSpy).toHaveBeenNthCalledWith(
          3,
          {
            view: 'people',
            icon: Users,
            label: 'ผู้เล่น',
            isCurrent: false,
            onSelect: onChangeSpy,
          },
          undefined,
        );
      });
    });
  });
});

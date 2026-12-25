import { act, render, screen } from '@testing-library/react';
import type { ReactNode } from 'react';
import { describe, expect, it, vi } from 'vitest';
import type { ButtonProps } from 'common/components/Button/types';
import { PlaceKind } from 'modules/connection/constants';
import type { Place } from 'modules/connection/types';
import buildRoom from 'testUtils/buildRoom';
import type { GetConnectionTextReturn } from './utils/getConnectionText/types';

describe('<AppHeader />', async () => {
  // NOTE: The click handler takes no event here, so a spec can call it bare.
  type ButtonSpyProps = Omit<ButtonProps, 'onClick'> & { onClick?: () => void };

  const openRulesDialogSpy = vi.fn();
  const getConnectionTextSpy = vi.fn<(place: Place) => GetConnectionTextReturn>(
    () => ({ label: 'ป้าย', announcement: 'ประกาศ' }),
  );
  const BrandSpy = vi.fn<() => ReactNode>(() => null);
  const ButtonSpy = vi.fn<(props: ButtonSpyProps) => ReactNode>(
    ({ children }) => <>{children}</>,
  );
  const LeaveButtonSpy = vi.fn<() => ReactNode>(() => null);

  vi.doMock('modules/rules/hooks/useRulesDialog', () => ({
    default: () => ({ openRulesDialog: openRulesDialogSpy }),
  }));
  vi.doMock('./utils/getConnectionText', () => ({
    default: getConnectionTextSpy,
  }));
  vi.doMock(
    'modules/root/pages/RootPage/components/AppHeader/components/Brand',
    () => ({
      default: BrandSpy,
    }),
  );
  vi.doMock(
    'modules/root/pages/RootPage/components/AppHeader/components/LeaveButton',
    () => ({
      default: LeaveButtonSpy,
    }),
  );
  vi.doMock('common/components/Button', () => ({ default: ButtonSpy }));

  const { default: AppHeader } = await import('.');

  const defaultProps: { place: Place } = {
    place: { at: PlaceKind.Door, isOnline: true },
  };

  describe('normal behavior', () => {
    describe('display', () => {
      it('should show the brand', () => {
        render(<AppHeader {...defaultProps} />);

        expect(BrandSpy).toHaveBeenCalledExactlyOnceWith({}, undefined);
      });

      it('should show the connection label and announce its full wording', () => {
        render(<AppHeader {...defaultProps} />);

        expect(getConnectionTextSpy).toHaveBeenCalledExactlyOnceWith(
          defaultProps.place,
        );
        expect(screen.getByText('ป้าย').ariaHidden).toBe('true');
        expect(screen.getByRole('status').textContent).toBe('ประกาศ');
      });

      it('should offer the rules', () => {
        render(<AppHeader {...defaultProps} />);

        expect(ButtonSpy).toHaveBeenCalledExactlyOnceWith(
          {
            variant: 'text',
            'aria-label': 'วิธีเล่น',
            onClick: openRulesDialogSpy,
            children: expect.anything(),
          },
          undefined,
        );
        expect(screen.getByText('วิธีเล่น')).toBeInstanceOf(HTMLSpanElement);
      });

      it('should not offer to leave', () => {
        render(<AppHeader {...defaultProps} />);

        expect(LeaveButtonSpy).not.toHaveBeenCalled();
      });
    });

    describe('event', () => {
      it('should open the rules when the rules button calls onClick()', () => {
        render(<AppHeader {...defaultProps} />);
        expect(openRulesDialogSpy).not.toHaveBeenCalled();

        act(() => {
          ButtonSpy.mock.lastCall?.[0].onClick?.();
        });

        expect(openRulesDialogSpy).toHaveBeenCalledExactlyOnceWith();
      });
    });
  });

  describe.each`
    name              | place                                                         | isOnline
    ${'online door'}  | ${{ at: PlaceKind.Door, isOnline: true }}                     | ${'true'}
    ${'offline door'} | ${{ at: PlaceKind.Door, isOnline: false }}                    | ${'false'}
    ${'returning'}    | ${{ at: PlaceKind.Returning, isOnline: false }}               | ${'false'}
    ${'online room'}  | ${{ at: PlaceKind.Room, isOnline: true, room: buildRoom() }}  | ${'true'}
    ${'offline room'} | ${{ at: PlaceKind.Room, isOnline: false, room: buildRoom() }} | ${'false'}
  `('place is $name', ({ place, isOnline }) => {
    describe('display', () => {
      it('should mark whether the connection is up', () => {
        render(<AppHeader place={place} />);

        expect(screen.getByText('ป้าย').dataset.online).toBe(isOnline);
      });
    });
  });

  describe.each`
    isOnline
    ${true}
    ${false}
  `('player is in a room with isOnline $isOnline', ({ isOnline }) => {
    describe('display', () => {
      it('should offer to leave', () => {
        render(
          <AppHeader
            place={{ at: PlaceKind.Room, isOnline, room: buildRoom() }}
          />,
        );

        expect(LeaveButtonSpy).toHaveBeenCalledExactlyOnceWith({}, undefined);
      });
    });
  });
});

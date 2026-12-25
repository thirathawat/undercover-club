import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import RoomContext from 'modules/room/contexts/RoomContext';
import buildRoom from 'testUtils/buildRoom';

describe('<RoomHeading />', async () => {
  const MOCK_ROOM = buildRoom();

  const sendCommandSpy = vi.fn();
  const describeGameSpy = vi.fn().mockReturnValue('game and round');
  const describeProgressSpy = vi.fn().mockReturnValue('progress');
  vi.doMock('./utils/describeGame', () => ({ default: describeGameSpy }));
  vi.doMock('./utils/describeProgress', () => ({
    default: describeProgressSpy,
  }));

  const { default: RoomHeading } = await import('.');

  const renderHeading = () =>
    render(
      <RoomContext
        value={{
          room: MOCK_ROOM,
          isDisabled: false,
          sendCommand: sendCommandSpy,
        }}
      >
        <RoomHeading />
      </RoomContext>,
    );

  describe('normal behavior', () => {
    describe('display', () => {
      it('should show the title, the game and the phase', () => {
        renderHeading();

        expect(
          screen
            .getByRole('heading', { level: 1, name: 'ห้องของเรา' })
            .getAttribute('tabindex'),
        ).toBe('-1');
        expect(screen.getByText('game and round')).toBeInstanceOf(HTMLElement);
        expect(screen.getByText('รอเพื่อน')).toBeInstanceOf(HTMLElement);
        expect(describeGameSpy).toHaveBeenCalledExactlyOnceWith(MOCK_ROOM);
      });

      it('should announce the progress', () => {
        renderHeading();

        expect(screen.getByRole('status').textContent).toBe('progress');
        expect(describeProgressSpy).toHaveBeenCalledExactlyOnceWith(MOCK_ROOM);
      });
    });
  });
});

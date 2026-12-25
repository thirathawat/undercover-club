import { render } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { Phase } from 'modules/connection/constants';
import type { Room } from 'modules/connection/types';
import RoomContext from 'modules/room/contexts/RoomContext';
import buildRoom from 'testUtils/buildRoom';

describe('<PeoplePanel />', async () => {
  const sendCommandSpy = vi.fn();
  const GameSettingsSpy = vi.fn<() => null>(() => null);
  vi.doMock('./components/GameSettings', () => ({ default: GameSettingsSpy }));
  const PlayerListSpy = vi.fn<() => null>(() => null);
  vi.doMock('./components/PlayerList', () => ({ default: PlayerListSpy }));

  const { default: PeoplePanel } = await import('.');

  const renderPanel = (room: Room) =>
    render(
      <RoomContext
        value={{ room, isDisabled: false, sendCommand: sendCommandSpy }}
      >
        <PeoplePanel />
      </RoomContext>,
    );

  describe('normal behavior', () => {
    describe('display', () => {
      it('should show the players and the settings', () => {
        renderPanel(buildRoom());

        expect(PlayerListSpy).toHaveBeenCalledExactlyOnceWith({}, undefined);
        expect(GameSettingsSpy).toHaveBeenCalledExactlyOnceWith({}, undefined);
      });
    });
  });

  describe('game is running', () => {
    describe('display', () => {
      it('should hide the settings', () => {
        renderPanel(buildRoom({ stage: { phase: Phase.Reveal } }));

        expect(PlayerListSpy).toHaveBeenCalledExactlyOnceWith({}, undefined);
        expect(GameSettingsSpy).not.toHaveBeenCalled();
      });
    });
  });
});

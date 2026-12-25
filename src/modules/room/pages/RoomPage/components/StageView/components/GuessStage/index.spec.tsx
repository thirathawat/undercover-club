import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { AvatarSize } from 'common/components/Avatar/constants';
import type { AvatarProps } from 'common/components/Avatar/types';
import { Phase, Role } from 'modules/connection/constants';
import type { StageOf } from 'modules/connection/types';
import RoomContext from 'modules/room/contexts/RoomContext';
import buildPlayer from 'testUtils/buildPlayer';
import buildRoom from 'testUtils/buildRoom';
import type { SkipGuessProps } from './components/SkipGuess/types';

describe('<GuessStage />', async () => {
  const MOCK_ROOM = buildRoom();
  const MOCK_STAGE: StageOf<Phase.Guess> = {
    phase: Phase.Guess,
    result: {
      counts: {},
      eliminated: { playerId: 'b', role: Role.WhiteGuy },
      guess: null,
    },
  };
  const MOCK_GUESSER = buildPlayer({ id: 'b', avatar: 3 });
  const MOCK_AWAY_GUESSER = buildPlayer({ id: 'b', connected: false });

  const sendCommandSpy = vi.fn();
  const findPlayerSpy = vi.fn().mockReturnValue(MOCK_GUESSER);
  const isViewerHostSpy = vi.fn().mockReturnValue(true);
  vi.doMock('modules/room/utils/findPlayer', () => ({
    default: findPlayerSpy,
  }));
  vi.doMock('modules/room/utils/isViewerHost', () => ({
    default: isViewerHostSpy,
  }));
  const AvatarSpy = vi.fn<(props: AvatarProps) => null>(() => null);
  vi.doMock('common/components/Avatar', () => ({ default: AvatarSpy }));
  const GuessFormSpy = vi.fn(() => null);
  vi.doMock('./components/GuessForm', () => ({ default: GuessFormSpy }));
  const SkipGuessSpy = vi.fn<(props: SkipGuessProps) => null>(() => null);
  vi.doMock('./components/SkipGuess', () => ({ default: SkipGuessSpy }));

  const { default: GuessStage } = await import('.');

  const renderStage = () =>
    render(
      <RoomContext
        value={{
          room: MOCK_ROOM,
          isDisabled: false,
          sendCommand: sendCommandSpy,
        }}
      >
        <GuessStage stage={MOCK_STAGE} />
      </RoomContext>,
    );

  describe('normal behavior', () => {
    describe('display', () => {
      it('should say who is guessing and wait', () => {
        renderStage();

        expect(findPlayerSpy).toHaveBeenCalledExactlyOnceWith({
          players: MOCK_ROOM.players,
          id: 'b',
        });
        expect(AvatarSpy).toHaveBeenCalledExactlyOnceWith(
          { index: 3, size: AvatarSize.Large },
          undefined,
        );
        expect(
          screen
            .getByRole('heading', { name: 'White Guy กำลังทายคำ' })
            .getAttribute('tabindex'),
        ).toBe('-1');
        expect(
          screen.getByText('ชื่อ-b ถูกโหวตออกและกำลังทายคำลับของพลเมือง'),
        ).toBeInstanceOf(HTMLElement);
        expect(screen.getByText('รอ White Guy ส่งคำตอบสุดท้าย')).toBeInstanceOf(
          HTMLElement,
        );
        expect(GuessFormSpy).not.toHaveBeenCalled();
        expect(SkipGuessSpy).not.toHaveBeenCalled();
      });
    });
  });

  describe('viewer is the guesser', () => {
    describe('display', () => {
      it('should ask for the guess', () => {
        findPlayerSpy.mockReturnValueOnce(buildPlayer({ id: 'a' }));

        renderStage();

        expect(
          screen
            .getByRole('heading', { name: 'โอกาสสุดท้ายของ White Guy' })
            .getAttribute('tabindex'),
        ).toBe('-1');
        expect(
          screen.getByText(
            'ทายได้ครั้งเดียว หากตรงกับคำลับของพลเมือง คุณชนะเกมนี้คนเดียว',
          ),
        ).toBeInstanceOf(HTMLElement);
        expect(GuessFormSpy).toHaveBeenCalledExactlyOnceWith({}, undefined);
      });
    });
  });

  describe('guesser is disconnected', () => {
    describe('display', () => {
      it('should let the host skip', () => {
        findPlayerSpy.mockReturnValueOnce(MOCK_AWAY_GUESSER);

        renderStage();

        expect(isViewerHostSpy).toHaveBeenCalledExactlyOnceWith(MOCK_ROOM);
        expect(SkipGuessSpy).toHaveBeenCalledExactlyOnceWith(
          { guesserName: 'ชื่อ-b' },
          undefined,
        );
      });
    });
  });

  describe('guesser is disconnected and viewer is a guest', () => {
    describe('display', () => {
      it('should not offer to skip', () => {
        findPlayerSpy.mockReturnValueOnce(MOCK_AWAY_GUESSER);
        isViewerHostSpy.mockReturnValueOnce(false);

        renderStage();

        expect(SkipGuessSpy).not.toHaveBeenCalled();
      });
    });
  });

  describe('guesser is not in the room', () => {
    describe('display', () => {
      it('should render nothing', () => {
        findPlayerSpy.mockReturnValueOnce(undefined);

        const { container } = renderStage();

        expect(container.firstChild).toBeNull();
      });
    });
  });
});

import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Category } from 'modules/connection/constants';
import LobbySettingsLink from '.';

describe('<LobbySettingsLink />', () => {
  const MOCK_SETTINGS = {
    category: Category.Food,
    undercovers: 2,
    whiteGuys: 0,
  };

  const onClickSpy = vi.fn();

  describe('normal behavior', () => {
    describe('display', () => {
      it('should sum up the settings', () => {
        render(
          <LobbySettingsLink settings={MOCK_SETTINGS} onClick={onClickSpy} />,
        );

        expect(screen.getByText('ของกิน · Undercover 2 คน')).toBeInstanceOf(
          HTMLElement,
        );
      });
    });

    describe('event', () => {
      it('should call onClick() when clicked', async () => {
        render(
          <LobbySettingsLink settings={MOCK_SETTINGS} onClick={onClickSpy} />,
        );

        await userEvent.click(
          screen.getByRole('button', { name: /ดูผู้เล่นและตั้งค่า/ }),
        );

        expect(onClickSpy).toHaveBeenCalledExactlyOnceWith(
          expect.objectContaining({ type: 'click' }),
        );
      });
    });
  });

  describe('White Guy is on', () => {
    describe('display', () => {
      it('should mention White Guy', () => {
        render(
          <LobbySettingsLink
            settings={{ ...MOCK_SETTINGS, whiteGuys: 1 }}
            onClick={onClickSpy}
          />,
        );

        expect(
          screen.getByText('ของกิน · Undercover 2 คน · White Guy 1 คน'),
        ).toBeInstanceOf(HTMLElement);
      });
    });
  });
});

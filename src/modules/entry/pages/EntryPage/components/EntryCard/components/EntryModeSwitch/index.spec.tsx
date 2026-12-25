import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { RequestType } from 'modules/connection/constants';
import EntryModeSwitch from '.';
import type { EntryModeSwitchProps } from './types';

describe('<EntryModeSwitch />', () => {
  const onChangeSpy = vi.fn<EntryModeSwitchProps['onChange']>();
  const defaultProps: EntryModeSwitchProps = {
    mode: RequestType.Create,
    isDisabled: false,
    onChange: onChangeSpy,
  };

  const button = (name: string) =>
    screen.getByRole<HTMLButtonElement>('button', { name });
  const pressed = () =>
    ['สร้างห้อง', 'เข้าห้องเพื่อน'].map((name) =>
      button(name).getAttribute('aria-pressed'),
    );

  describe('normal behavior', () => {
    describe('display', () => {
      it('should name the group of both ways in', () => {
        render(<EntryModeSwitch {...defaultProps} />);

        expect(
          screen.getByRole('group', { name: 'เลือกวิธีเข้าห้อง' }),
        ).toBeInstanceOf(HTMLElement);
      });
    });

    describe('event', () => {
      it.each`
        name            | mode
        ${'สร้างห้อง'}    | ${'create'}
        ${'เข้าห้องเพื่อน'} | ${'join'}
      `('should call onChange() with $mode when click $name', async (row) => {
        const user = userEvent.setup();
        render(<EntryModeSwitch {...defaultProps} />);

        await user.click(button(row.name));

        expect(onChangeSpy).toHaveBeenCalledExactlyOnceWith(row.mode);
      });
    });
  });

  describe.each`
    mode                   | states
    ${RequestType.Create}  | ${['true', 'false']}
    ${RequestType.Join}    | ${['false', 'true']}
    ${RequestType.Recover} | ${['false', 'true']}
  `('mode = $mode', ({ mode, states }) => {
    describe('display', () => {
      it('should press its way in', () => {
        render(<EntryModeSwitch {...defaultProps} mode={mode} />);

        expect(pressed()).toEqual(states);
      });
    });
  });

  describe('disabled', () => {
    describe('display', () => {
      it('should disable both buttons', () => {
        render(<EntryModeSwitch {...defaultProps} isDisabled />);

        expect(button('สร้างห้อง').disabled).toBe(true);
        expect(button('เข้าห้องเพื่อน').disabled).toBe(true);
      });
    });
  });
});

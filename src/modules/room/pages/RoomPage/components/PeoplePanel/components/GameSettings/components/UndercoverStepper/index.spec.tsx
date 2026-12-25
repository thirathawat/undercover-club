import { act, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import type { IconButtonProps } from 'common/components/IconButton/types';

describe('<UndercoverStepper />', async () => {
  const onChangeSpy = vi.fn();
  const IconButtonSpy = vi.fn<
    (props: IconButtonProps & { onClick: () => void }) => null
  >(() => null);
  vi.doMock('common/components/IconButton', () => ({ default: IconButtonSpy }));

  const { default: UndercoverStepper } = await import('.');

  const renderStepper = (value: number, isDisabled = false) =>
    render(
      <UndercoverStepper
        value={value}
        isDisabled={isDisabled}
        onChange={onChangeSpy}
      />,
    );

  describe('normal behavior', () => {
    describe.each`
      value | canGoDown | canGoUp
      ${1}  | ${false}  | ${true}
      ${2}  | ${true}   | ${true}
      ${3}  | ${true}   | ${false}
    `('value = $value', ({ value, canGoDown, canGoUp }) => {
      describe('display', () => {
        it('should stop at the limits', () => {
          renderStepper(value);

          const shared = {
            onClick: expect.any(Function) as unknown,
            children: expect.anything() as unknown,
          };
          expect(screen.getByText(String(value))).toBeInstanceOf(HTMLElement);
          expect(IconButtonSpy).toHaveBeenCalledTimes(2);
          expect(IconButtonSpy).toHaveBeenNthCalledWith(
            1,
            {
              ...shared,
              'aria-label': 'ลดจำนวน Undercover',
              disabled: !canGoDown,
            },
            undefined,
          );
          expect(IconButtonSpy).toHaveBeenNthCalledWith(
            2,
            {
              ...shared,
              'aria-label': 'เพิ่มจำนวน Undercover',
              disabled: !canGoUp,
            },
            undefined,
          );
        });
      });
    });

    describe('event', () => {
      it('should call onChange() with one fewer when click minus', () => {
        renderStepper(2);

        act(() => IconButtonSpy.mock.calls[0]?.[0].onClick());

        expect(onChangeSpy).toHaveBeenCalledExactlyOnceWith(1);
      });

      it('should call onChange() with one more when click plus', () => {
        renderStepper(2);

        act(() => IconButtonSpy.mock.calls[1]?.[0].onClick());

        expect(onChangeSpy).toHaveBeenCalledExactlyOnceWith(3);
      });
    });
  });

  describe('stepper is disabled', () => {
    describe('display', () => {
      it('should lock both buttons', () => {
        renderStepper(2, true);

        expect(IconButtonSpy).toHaveBeenCalledTimes(2);
        expect(IconButtonSpy).toHaveBeenNthCalledWith(
          1,
          expect.objectContaining({ disabled: true }),
          undefined,
        );
        expect(IconButtonSpy).toHaveBeenNthCalledWith(
          2,
          expect.objectContaining({ disabled: true }),
          undefined,
        );
      });
    });
  });
});

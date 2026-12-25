import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Category } from 'modules/connection/constants';
import CategoryOption from '.';

describe('<CategoryOption />', () => {
  const onSelectSpy = vi.fn();

  const defaultProps = {
    category: Category.Food,
    isSelected: false,
    isDisabled: false,
    onSelect: onSelectSpy,
  };

  describe('normal behavior', () => {
    describe.each`
      category           | text
      ${Category.Mix}    | ${'รวมมิตร'}
      ${Category.Food}   | ${'ของกิน'}
      ${Category.Places} | ${'สถานที่'}
      ${Category.Things} | ${'รอบตัว'}
    `('category = $category', ({ category, text }) => {
      describe('display', () => {
        it(`should be named "${text}"`, () => {
          render(<CategoryOption {...defaultProps} category={category} />);

          expect(
            screen.getByRole('button', { name: text, pressed: false }),
          ).toBeInstanceOf(HTMLElement);
        });
      });
    });

    describe('event', () => {
      it('should call onSelect() with the category when clicked', async () => {
        render(<CategoryOption {...defaultProps} />);

        await userEvent.click(screen.getByRole('button'));

        expect(onSelectSpy).toHaveBeenCalledExactlyOnceWith('food');
      });
    });
  });

  describe('category is chosen', () => {
    describe('display', () => {
      it('should be pressed', () => {
        render(<CategoryOption {...defaultProps} isSelected />);

        expect(screen.getByRole('button', { pressed: true })).toBeInstanceOf(
          HTMLElement,
        );
      });
    });
  });

  describe('option is disabled', () => {
    describe('display', () => {
      it('should not be available', () => {
        render(<CategoryOption {...defaultProps} isDisabled />);

        expect(screen.getByRole<HTMLButtonElement>('button').disabled).toBe(
          true,
        );
      });
    });
  });
});

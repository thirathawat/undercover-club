import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import FilterSelect from '.';

describe('<FilterSelect />', () => {
  const onChangeSpy = vi.fn();

  const defaultProps = {
    label: 'รอบ',
    allLabel: 'ทุกรอบ',
    options: new Map([
      ['1', 'รอบ 1'],
      ['2', 'รอบ 2'],
    ]),
    value: '',
    onChange: onChangeSpy,
  };

  describe('normal behavior', () => {
    describe('display', () => {
      it('should offer everything first, then each option', () => {
        render(<FilterSelect {...defaultProps} />);

        expect(
          screen
            .getAllByRole<HTMLOptionElement>('option')
            .map(({ value, text }) => [value, text]),
        ).toEqual([
          ['', 'ทุกรอบ'],
          ['1', 'รอบ 1'],
          ['2', 'รอบ 2'],
        ]);
      });
    });

    describe('event', () => {
      it('should call onChange() with the value when an option is chosen', async () => {
        render(<FilterSelect {...defaultProps} />);

        await userEvent.selectOptions(
          screen.getByRole('combobox', { name: 'รอบ' }),
          'รอบ 2',
        );

        expect(onChangeSpy).toHaveBeenCalledExactlyOnceWith('2');
      });
    });
  });

  describe('filter is in use', () => {
    describe('display', () => {
      it('should show the chosen option and mark the menu', () => {
        const { container } = render(
          <FilterSelect {...defaultProps} value="2" />,
        );

        expect(screen.getByRole<HTMLSelectElement>('combobox').value).toBe('2');
        expect(container.querySelector('[data-active="true"]')).not.toBeNull();
      });
    });
  });
});

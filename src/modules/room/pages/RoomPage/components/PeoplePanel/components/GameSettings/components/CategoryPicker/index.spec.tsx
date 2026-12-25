import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { Category } from 'modules/connection/constants';
import type { CategoryOptionProps } from './components/CategoryOption/types';

describe('<CategoryPicker />', async () => {
  const onChangeSpy = vi.fn();
  const CategoryOptionSpy = vi.fn<(props: CategoryOptionProps) => null>(
    () => null,
  );
  vi.doMock('./components/CategoryOption', () => ({
    default: CategoryOptionSpy,
  }));

  const { default: CategoryPicker } = await import('.');

  describe('normal behavior', () => {
    describe('display', () => {
      it('should offer every word pack and mark the chosen one', () => {
        render(
          <CategoryPicker
            value={Category.Places}
            isDisabled={false}
            onChange={onChangeSpy}
          />,
        );

        const shared = { isDisabled: false, onSelect: onChangeSpy };
        expect(screen.getByRole('group', { name: 'หมวดคำลับ' })).toBeInstanceOf(
          HTMLElement,
        );
        expect(CategoryOptionSpy).toHaveBeenCalledTimes(4);
        expect(CategoryOptionSpy).toHaveBeenNthCalledWith(
          1,
          { ...shared, category: 'mix', isSelected: false },
          undefined,
        );
        expect(CategoryOptionSpy).toHaveBeenNthCalledWith(
          2,
          { ...shared, category: 'food', isSelected: false },
          undefined,
        );
        expect(CategoryOptionSpy).toHaveBeenNthCalledWith(
          3,
          { ...shared, category: 'places', isSelected: true },
          undefined,
        );
        expect(CategoryOptionSpy).toHaveBeenNthCalledWith(
          4,
          { ...shared, category: 'things', isSelected: false },
          undefined,
        );
      });
    });
  });
});

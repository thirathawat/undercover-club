import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

describe('<RuleSection />', async () => {
  const { default: RuleSection } = await import('.');

  describe('normal behavior', () => {
    describe('display', () => {
      it('should show one list item with the title and each paragraph in order', () => {
        const { container } = render(
          <RuleSection title="โหวต" paragraphs={['ข้อแรก', 'ข้อสอง']} />,
        );

        expect(screen.getByRole('listitem')).toBeInstanceOf(HTMLLIElement);
        expect(container.querySelector('strong')?.textContent).toBe('โหวต');
        expect(
          Array.from(container.querySelectorAll('p'), (p) => p.textContent),
        ).toEqual(['ข้อแรก', 'ข้อสอง']);
      });
    });
  });
});

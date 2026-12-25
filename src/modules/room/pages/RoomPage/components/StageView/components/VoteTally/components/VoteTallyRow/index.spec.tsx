import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import VoteTallyRow from '.';

describe('<VoteTallyRow />', () => {
  describe('normal behavior', () => {
    describe('display', () => {
      it('should show the votes as text and as a share', () => {
        const { container } = render(
          <VoteTallyRow name="มิ้นท์" count={1} total={4} />,
        );

        expect(screen.getByText('มิ้นท์')).toBeInstanceOf(HTMLElement);
        expect(screen.getByText('1 โหวต')).toBeInstanceOf(HTMLElement);
        expect(
          container
            .querySelector<HTMLElement>('[style]')
            ?.style.getPropertyValue('--vote-share'),
        ).toBe('0.25');
      });
    });
  });
});

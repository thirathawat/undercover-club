import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import styles from './styles.module.css';

describe('<Brand />', async () => {
  const { default: Brand } = await import('.');

  describe('normal behavior', () => {
    describe('display', () => {
      it('should show the name of the game beside its logo', () => {
        const { container } = render(<Brand />);

        expect(screen.getByText('undercover')).toBeInstanceOf(HTMLSpanElement);
        expect(container.querySelector('svg')?.ariaHidden).toBe('true');
        expect(container.firstElementChild?.classList).toContain(styles.brand);
      });
    });
  });
});

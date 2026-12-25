import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import styles from './styles.module.css';

describe('<WaitingDots />', async () => {
  const { default: WaitingDots } = await import('.');

  describe('normal behavior', () => {
    describe('display', () => {
      it('should show three dots that assistive technology skips', () => {
        const { container } = render(<WaitingDots />);

        const dots = container.querySelector('span');
        expect(dots?.querySelectorAll('i')).toHaveLength(3);
        expect(dots?.ariaHidden).toBe('true');
        expect(dots?.classList).toContain(styles.dots);
      });
    });
  });
});

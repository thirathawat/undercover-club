import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import useSelectOnMount from '.';

describe('useSelectOnMount()', () => {
  function Example() {
    return <input ref={useSelectOnMount()} value="link" readOnly />;
  }

  describe('normal behavior', () => {
    it('should focus the field and select its text', () => {
      render(<Example />);

      const input = screen.getByRole<HTMLInputElement>('textbox');
      expect(document.activeElement).toBe(input);
      expect(input.selectionStart).toBe(0);
      expect(input.selectionEnd).toBe('link'.length);
    });
  });
});

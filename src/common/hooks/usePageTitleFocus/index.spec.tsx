import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

describe('usePageTitleFocus()', async () => {
  const { default: usePageTitleFocus } = await import('.');

  function Page({
    isEnabled,
    hasTitle = true,
  }: {
    isEnabled: boolean;
    hasTitle?: boolean;
  }) {
    const pageRef = usePageTitleFocus(isEnabled);

    return (
      <div ref={pageRef}>
        {hasTitle && <h1 tabIndex={-1}>ห้องของเรา</h1>}
        <button type="button">ข้างใน</button>
      </div>
    );
  }

  const title = () => screen.getByRole('heading', { level: 1 });

  describe('focus is enabled', () => {
    it('should focus the page title', () => {
      render(<Page isEnabled />);

      expect(document.activeElement).toBe(title());
    });

    it('should not take the focus back on a rerender', () => {
      const { rerender } = render(<Page isEnabled />);
      screen.getByRole('button').focus();

      rerender(<Page isEnabled />);

      expect(document.activeElement).toBe(screen.getByRole('button'));
    });
  });

  describe('focus is disabled', () => {
    it('should leave the focus alone', () => {
      render(<Page isEnabled={false} />);

      expect(document.activeElement).toBe(document.body);
    });

    it('should focus the page title once it is enabled', () => {
      const { rerender } = render(<Page isEnabled={false} />);

      rerender(<Page isEnabled />);

      expect(document.activeElement).toBe(title());
    });
  });

  describe('page has no title', () => {
    it('should leave the focus alone', () => {
      render(<Page isEnabled hasTitle={false} />);

      expect(document.activeElement).toBe(document.body);
    });
  });
});

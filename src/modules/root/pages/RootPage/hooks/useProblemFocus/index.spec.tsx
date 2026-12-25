import { render, screen } from '@testing-library/react';
import { useEffect, useRef, type ReactNode } from 'react';
import { describe, expect, it } from 'vitest';
import { RefusalCode } from 'modules/connection/constants';
import type { Problem } from 'modules/connection/types';

describe('useProblemFocus()', async () => {
  const MOCK_PROBLEM = { code: RefusalCode.NameTaken };

  const { default: useProblemFocus } = await import('.');

  interface PageProps {
    problem?: Problem;
    page?: string;
    hasDialog?: boolean;
    isDialogOpen?: boolean;
    children?: ReactNode;
  }

  function Page({
    problem,
    page = 'door',
    hasDialog,
    isDialogOpen,
    children,
  }: PageProps) {
    const bannerRef = useProblemFocus({ problem, page });

    return (
      <>
        <div ref={bannerRef} role="alert" tabIndex={-1}>
          ปัญหา
        </div>
        {children}
        <button type="button">ข้างนอก</button>
        {hasDialog && (
          <dialog open={isDialogOpen}>
            <button type="button">ข้างใน</button>
          </dialog>
        )}
      </>
    );
  }

  const focusButton = (name: string) =>
    screen.getByRole('button', { name, hidden: true }).focus();

  describe('normal behavior', () => {
    it('should focus the banner', () => {
      render(<Page problem={MOCK_PROBLEM} />);

      expect(document.activeElement).toBe(screen.getByRole('alert'));
    });
  });

  describe('there is no problem', () => {
    it('should leave the focus alone', () => {
      render(<Page />);

      expect(document.activeElement).toBe(document.body);
    });
  });

  describe('a child takes the focus at the same time', () => {
    it('should still focus the banner', () => {
      function Title() {
        const titleRef = useRef<HTMLHeadingElement>(null);
        useEffect(() => titleRef.current?.focus(), []);
        return (
          <h1 ref={titleRef} tabIndex={-1}>
            หน้าใหม่
          </h1>
        );
      }

      render(
        <Page problem={MOCK_PROBLEM}>
          <Title />
        </Page>,
      );

      expect(document.activeElement).toBe(screen.getByRole('alert'));
    });
  });

  describe('problem is replaced by a new one', () => {
    it('should focus the banner again', () => {
      const { rerender } = render(<Page problem={MOCK_PROBLEM} />);
      focusButton('ข้างนอก');

      rerender(<Page problem={{ code: RefusalCode.NameTaken }} />);

      expect(document.activeElement).toBe(screen.getByRole('alert'));
    });
  });

  describe('page changes under the problem', () => {
    it('should focus the banner again', () => {
      const { rerender } = render(<Page problem={MOCK_PROBLEM} />);
      focusButton('ข้างนอก');

      rerender(<Page problem={MOCK_PROBLEM} page="ABC234" />);

      expect(document.activeElement).toBe(screen.getByRole('alert'));
    });
  });

  describe('problem stays the same', () => {
    it('should not take the focus back', () => {
      const { rerender } = render(<Page problem={MOCK_PROBLEM} />);
      focusButton('ข้างนอก');

      rerender(<Page problem={MOCK_PROBLEM} />);

      expect(document.activeElement).toBe(
        screen.getByRole('button', { name: 'ข้างนอก' }),
      );
    });
  });

  describe('dialog is open', () => {
    it('should leave the focus in the dialog', () => {
      const { rerender } = render(
        <Page problem={MOCK_PROBLEM} hasDialog isDialogOpen />,
      );
      focusButton('ข้างใน');

      rerender(
        <Page
          problem={{ code: RefusalCode.NameTaken }}
          hasDialog
          isDialogOpen
        />,
      );

      expect(document.activeElement).toBe(
        screen.getByRole('button', { name: 'ข้างใน' }),
      );
    });
  });

  describe('dialog is closed', () => {
    it('should focus the banner', () => {
      render(<Page problem={MOCK_PROBLEM} hasDialog />);

      expect(document.activeElement).toBe(screen.getByRole('alert'));
    });
  });
});

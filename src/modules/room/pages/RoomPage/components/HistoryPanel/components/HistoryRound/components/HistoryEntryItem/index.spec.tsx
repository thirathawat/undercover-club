import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import type { AvatarProps } from 'common/components/Avatar/types';
import buildHistoryEntry from 'testUtils/buildHistoryEntry';
import styles from './styles.module.css';

describe('<HistoryEntryItem />', async () => {
  const MOCK_ENTRY = buildHistoryEntry({ id: 1, text: 'หวาน' });

  const AvatarSpy = vi.fn<(props: AvatarProps) => null>(() => null);
  vi.doMock('common/components/Avatar', () => ({ default: AvatarSpy }));

  const { default: HistoryEntryItem } = await import('.');

  describe('normal behavior', () => {
    describe('display', () => {
      it('should show who gave the clue', () => {
        render(<HistoryEntryItem entry={MOCK_ENTRY} isOwn={false} />);

        expect(screen.getByText('ชื่อ-a').textContent).toBe('ชื่อ-a');
        expect(screen.getByText('หวาน')).toBeInstanceOf(HTMLElement);
        expect(AvatarSpy).toHaveBeenCalledExactlyOnceWith(
          { className: styles.avatar, index: MOCK_ENTRY.avatar },
          undefined,
        );
      });
    });
  });

  describe('viewer gave the clue', () => {
    describe('display', () => {
      it('should mark it as their own', () => {
        render(<HistoryEntryItem entry={MOCK_ENTRY} isOwn />);

        expect(screen.getByText('คุณ')).toBeInstanceOf(HTMLElement);
      });
    });
  });

  describe('turn was skipped', () => {
    describe('display', () => {
      it('should say so instead of a clue', () => {
        render(
          <HistoryEntryItem
            entry={{ ...MOCK_ENTRY, text: '', skipped: true }}
            isOwn={false}
          />,
        );

        expect(screen.getByText('ข้ามตา — ผู้เล่นหลุดการเชื่อมต่อ')).toBeInstanceOf(
          HTMLElement,
        );
      });
    });
  });
});

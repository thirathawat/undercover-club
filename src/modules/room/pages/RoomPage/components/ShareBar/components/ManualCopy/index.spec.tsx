import { render, screen } from '@testing-library/react';
import { createRef } from 'react';
import { describe, expect, it, vi } from 'vitest';

describe('<ManualCopy />', async () => {
  const MOCK_REF = createRef<HTMLInputElement>();

  const useSelectOnMountSpy = vi.fn().mockReturnValue(MOCK_REF);
  vi.doMock('./hooks/useSelectOnMount', () => ({
    default: useSelectOnMountSpy,
  }));

  const { default: ManualCopy } = await import('.');

  describe('normal behavior', () => {
    describe('display', () => {
      it('should offer the link in a field that gets selected', () => {
        render(<ManualCopy link="https://example.com/?room=ABC234" />);

        const input = screen.getByLabelText<HTMLInputElement>('ลิงก์เข้าห้อง');
        expect(input.value).toBe('https://example.com/?room=ABC234');
        expect(input.readOnly).toBe(true);
        expect(useSelectOnMountSpy).toHaveBeenCalledExactlyOnceWith();
        expect(MOCK_REF.current).toBe(input);
        expect(screen.getByRole('status').textContent).toBe(
          'เลือกข้อความแล้วคัดลอกลิงก์ด้านล่างให้เพื่อน',
        );
      });
    });
  });
});

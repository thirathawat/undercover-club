import { renderHook } from '@testing-library/react';
import { useContext, type ReactNode } from 'react';
import { describe, expect, it, vi } from 'vitest';
import buildRoom from 'testUtils/buildRoom';
import type { RoomContextValue } from './types';

describe('<RoomContext />', async () => {
  const MOCK_VALUE: RoomContextValue = {
    room: buildRoom(),
    isDisabled: false,
    sendCommand: vi.fn<RoomContextValue['sendCommand']>(),
  };

  const { default: RoomContext, useRoomContext } = await import('.');

  const wrapper = ({ children }: { children: ReactNode }) => (
    <RoomContext value={MOCK_VALUE}>{children}</RoomContext>
  );

  describe('context', () => {
    it('should have no default value', () => {
      const { result } = renderHook(() => useContext(RoomContext));

      expect(result.current).toBeUndefined();
    });
  });

  describe('hook', () => {
    describe('provider is above', () => {
      it('should return the value of the provider', () => {
        const { result } = renderHook(() => useRoomContext(), { wrapper });

        expect(result.current).toBe(MOCK_VALUE);
      });
    });

    describe('provider is missing', () => {
      it('should throw', () => {
        vi.spyOn(console, 'error').mockImplementation(() => {});

        expect(() => renderHook(() => useRoomContext())).toThrow(
          'this part of the room needs a RoomContext above it',
        );
      });
    });
  });
});

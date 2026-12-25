import { renderHook } from '@testing-library/react';
import { useContext, type ReactNode } from 'react';
import { describe, expect, it, vi } from 'vitest';
import GameConnectionContext, { useGameConnectionContext } from '.';
import type { GameConnectionContextValue } from './types';

describe('<GameConnectionContext />', () => {
  const MOCK_CONNECTION: GameConnectionContextValue = {
    getState: vi.fn<GameConnectionContextValue['getState']>(),
    subscribe: vi.fn<GameConnectionContextValue['subscribe']>(),
    send: vi.fn<GameConnectionContextValue['send']>(),
    dismissProblem: vi.fn<GameConnectionContextValue['dismissProblem']>(),
  };

  const wrapper = ({ children }: { children: ReactNode }) => (
    <GameConnectionContext value={MOCK_CONNECTION}>
      {children}
    </GameConnectionContext>
  );

  describe('context', () => {
    it('should have no default value', () => {
      const { result } = renderHook(() => useContext(GameConnectionContext));

      expect(result.current).toBeUndefined();
    });
  });

  describe('hook', () => {
    describe('provider is above', () => {
      it('should give the connection of the provider', () => {
        const { result } = renderHook(() => useGameConnectionContext(), {
          wrapper,
        });

        expect(result.current).toBe(MOCK_CONNECTION);
      });
    });

    describe('provider is missing', () => {
      it('should throw', () => {
        expect(() => renderHook(() => useGameConnectionContext())).toThrow(
          'the game needs a GameConnectionContext above it',
        );
      });
    });
  });
});

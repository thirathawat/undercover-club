import { render } from '@testing-library/react';
import type { ReactNode } from 'react';
import { describe, expect, it, vi } from 'vitest';
import type { PopupRendererProps } from 'common/components/PopupRenderer/types';

describe('<RulesDialogController />', async () => {
  const PopupRendererSpy = vi.fn<
    (props: PopupRendererProps<object>) => ReactNode
  >(() => null);
  const RulesDialogSpy = vi.fn<() => ReactNode>(() => null);

  vi.doMock('common/components/PopupRenderer', () => ({
    default: PopupRendererSpy,
  }));
  vi.doMock('modules/rules/components/RulesDialog', () => ({
    default: RulesDialogSpy,
  }));

  const { default: RulesDialogController } = await import('.');

  describe('normal behavior', () => {
    describe('display', () => {
      it('should render the rules dialog for its popup', () => {
        render(<RulesDialogController />);

        expect(PopupRendererSpy).toHaveBeenCalledExactlyOnceWith(
          { popupKey: 'rules.rules-dialog', Component: RulesDialogSpy },
          undefined,
        );
        expect(RulesDialogSpy).not.toHaveBeenCalled();
      });
    });
  });
});

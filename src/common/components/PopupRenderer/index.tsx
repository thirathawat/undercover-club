import { useEffect } from 'react';
import { usePopupContext } from 'common/contexts/PopupContext';
import type { PopupRendererProps } from './types';

/**
 * Shows one popup while it is the open one. Props: {@link PopupRendererProps}.
 *
 * Unmounting it closes its popup, so the popup does not come back later.
 *
 * @typeParam ComponentProps - What the popup is opened with
 *
 * @example States
 * ```tsx
 * <PopupRenderer popupKey={RulesPopableKey.RulesDialog} Component={RulesDialog} />
 * ```
 */
export default function PopupRenderer<ComponentProps extends object>({
  popupKey,
  Component,
}: PopupRendererProps<ComponentProps>) {
  const { popup, closePopup } = usePopupContext();

  useEffect(() => () => closePopup(popupKey), [closePopup, popupKey]);

  if (popup?.popupKey !== popupKey) {
    return null;
  }
  // NOTE: The key's open hook is the only opener and types these props.
  return <Component {...(popup.componentProps as ComponentProps)} />;
}

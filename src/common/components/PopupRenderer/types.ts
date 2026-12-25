import type { ComponentType } from 'react';

/** Props of the popup renderer. */
export interface PopupRendererProps<ComponentProps extends object> {
  popupKey: string;
  /** Receives the `componentProps` its opener gave. */
  Component: ComponentType<ComponentProps>;
}

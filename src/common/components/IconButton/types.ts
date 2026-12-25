import type { ComponentPropsWithRef } from 'react';

/** Props of the icon button; native `button` props are passed on. */
export interface IconButtonProps extends ComponentPropsWithRef<'button'> {
  /** The only name the button has, since it shows no text. */
  'aria-label': string;
}

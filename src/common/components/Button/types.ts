import type { ComponentPropsWithRef } from 'react';

/** Props of the button; native `button` props are passed on. */
export interface ButtonProps extends ComponentPropsWithRef<'button'> {
  variant?: 'primary' | 'secondary' | 'danger' | 'text';
}

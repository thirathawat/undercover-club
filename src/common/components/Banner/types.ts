import type { ComponentPropsWithRef } from 'react';
import type { BannerTone } from './constants';

/** Props of the banner; native `div` props are passed on. */
export interface BannerProps extends ComponentPropsWithRef<'div'> {
  /** An error interrupts a screen reader; a notice waits its turn. */
  tone: BannerTone;
}

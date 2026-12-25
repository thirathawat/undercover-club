import type { ComponentProps } from 'react';
import type { AvatarSize } from './constants';

/** Props of the avatar; native `span` props are passed on. */
export interface AvatarProps extends Omit<ComponentProps<'span'>, 'children'> {
  /** Avatar number stored by the server. */
  index: number;
  size?: AvatarSize;
}

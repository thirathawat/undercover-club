import type { SecretKind } from 'modules/connection/constants';
import type { Secret } from 'modules/connection/types';

/** Props of the secret card. */
export interface SecretCardProps {
  secret: Exclude<Secret, { kind: SecretKind.None }>;
  /** Uses wording that fits a White Guy too, so nobody stands out. */
  isNeutral: boolean;
}

/** Texts of the card in one wording. */
export interface SecretWording {
  label: string;
  show: string;
  hide: string;
}

/** Props of the avatar picker. */
export interface AvatarPickerProps {
  /** Number of the chosen avatar. */
  value: number;
  isDisabled: boolean;
  onChange: (index: number) => void;
}

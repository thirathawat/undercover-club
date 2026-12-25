/** Props of the White Guy switch. */
export interface WhiteGuyToggleProps {
  /** White Guys in the game. */
  value: number;
  isDisabled: boolean;
  onChange: (value: number) => void;
}

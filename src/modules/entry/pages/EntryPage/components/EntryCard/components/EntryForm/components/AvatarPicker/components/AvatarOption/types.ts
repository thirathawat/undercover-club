/** Props of one avatar to choose. */
export interface AvatarOptionProps {
  index: number;
  emoji: string;
  isSelected: boolean;
  /** Called with `index`. */
  onSelect: (index: number) => void;
}

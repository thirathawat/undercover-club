/** Props of one filter menu. */
export interface FilterSelectProps {
  label: string;
  /** Text of the option that turns the filter off. */
  allLabel: string;
  /** Option labels by value. */
  options: ReadonlyMap<string, string>;
  /** Chosen value; an empty string means "all". */
  value: string;
  onChange: (value: string) => void;
}

/** Two wordings of the same connection state. */
export interface GetConnectionTextReturn {
  /** Short text beside the dot in the header. */
  label: string;
  /** Full text for a screen reader. */
  announcement: string;
}

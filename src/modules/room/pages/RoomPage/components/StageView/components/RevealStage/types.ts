/** Texts of the stage in one wording. */
export interface RevealWording {
  title: string;
  description: string;
  /** Replaces the description once the viewer is ready. */
  readyDescription: string;
  confirm: string;
}

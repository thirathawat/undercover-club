/** The popup on screen and the props its opener gave it. */
export interface OpenPopup {
  /** Member of a module's popup key enum. */
  popupKey: string;
  componentProps: object;
}

/** What the popup provider shares. */
export interface PopupContextValue {
  /** Shows a popup in place of any other one. Stable across renders. */
  openPopup: (popup: OpenPopup) => void;
  /** Hides the popup with this key, if it is the open one. Stable. */
  closePopup: (popupKey: string) => void;
  /** Absent while no popup is open. */
  popup?: OpenPopup;
}

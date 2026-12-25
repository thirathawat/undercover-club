/** How a copy to the clipboard went. */
export enum CopyStatus {
  Idle = 'idle',
  Copying = 'copying',
  Copied = 'copied',
  /** The browser refused. */
  Failed = 'failed',
}

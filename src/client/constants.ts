/** Element of `index.html` that holds the app. */
export const ROOT_ELEMENT_ID = 'root';

/** Path the game server listens on for its connection. */
export const SERVER_PATH = '/ws';

/** Protocol of a page served over TLS, which may only open a secure socket. */
export const SECURE_PAGE_PROTOCOL = 'https:';

/** How the socket to the server is opened. */
export enum SocketProtocol {
  Secure = 'wss',
  Plain = 'ws',
}

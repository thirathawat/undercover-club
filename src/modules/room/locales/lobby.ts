import type { LobbyCountParams } from './types';

export const INVITE_TITLE = 'ชวนเพื่อนมาให้ครบวง';
export const READY_TITLE = 'พร้อมจับสายลับหรือยัง?';
/** Says how many more friends the game needs. */
export const MISSING = (count: number): string =>
  `อีก ${count} คนก็เริ่มได้ แชร์รหัสห้องให้เพื่อนเลย`;
export const READY_DESCRIPTION = 'เลือกหมวดคำในหน้าผู้เล่น แล้วเริ่มเกมกัน';
/** Says how full the room is and how many can start. */
export const COUNT = ({ count, minimum }: LobbyCountParams): string =>
  `${count} คนในห้อง · เกมนี้เริ่มได้ตั้งแต่ ${minimum} คน`;
export const START = 'เริ่มเกม';
export const WAITING = 'รอเจ้าของห้องเริ่มเกม';
export const HOST_DISCONNECTED = 'รอเพื่อนที่หลุดกลับมา หรือไปหน้าผู้เล่นเพื่อนำออกก่อนเริ่ม';
export const GUEST_DISCONNECTED = 'รอเพื่อนที่หลุดกลับมา หรือให้เจ้าของห้องนำออกก่อนเริ่ม';

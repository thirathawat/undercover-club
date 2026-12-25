import type { ProgressParams } from './types';

/** Says how many have seen their secret. */
export const PROGRESS = ({ done, total }: ProgressParams): string =>
  `${done} / ${total} คนพร้อมแล้ว`;
export const WAITING = 'พร้อมแล้ว รอเพื่อน';
export const WORD_TITLE = 'ดูคำลับ แล้วเก็บไว้ในใจ';
export const WORD_DESCRIPTION =
  'จำคำลับของคุณโดยไม่ให้เพื่อนเห็นจอ เมื่อจำได้แล้ว กดพร้อมเพื่อรอเพื่อน';
export const WORD_READY_DESCRIPTION = 'คุณพร้อมแล้ว รอให้เพื่อนจำคำลับครบทุกคน';
export const WORD_CONFIRM = 'จำคำแล้ว พร้อมเล่น';
export const NEUTRAL_TITLE = 'ดูข้อมูลลับ แล้วเก็บไว้ในใจ';
export const NEUTRAL_DESCRIPTION =
  'ดูข้อมูลลับของคุณโดยไม่ให้เพื่อนเห็นจอ เมื่อจำได้แล้ว กดพร้อมเพื่อรอเพื่อน';
export const NEUTRAL_READY_DESCRIPTION = 'คุณพร้อมแล้ว รอให้เพื่อนดูข้อมูลลับครบทุกคน';
export const NEUTRAL_CONFIRM = 'จำข้อมูลแล้ว พร้อมเล่น';

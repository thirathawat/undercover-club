import type { ProgressParams } from './types';

/** Names the round while voting. */
export const ROUND = (round: number): string => `รอบ ${round} · โหวต`;
export const TITLE = 'ใครได้คำไม่เหมือนพวกเรา?';
export const RUNOFF_TITLE = 'คะแนนเสมอ โหวตตัดสินกัน';
export const DISCUSS = 'เปิดสมุดคำใบ้ คุยกันต่อหน้า';
export const CHOOSE = 'แล้วเลือกคนที่คิดว่าเป็น Undercover';
export const CHOOSE_WITH_WHITE_GUY =
  'แล้วเลือกคนที่คิดว่าเป็น Undercover หรือ White Guy';
/** Says how many have voted. */
export const PROGRESS = ({ done, total }: ProgressParams): string =>
  `${done} / ${total} คนโหวตแล้ว`;
export const CANDIDATES = 'เลือกผู้เล่นที่สงสัย';
export const CONFIRM = 'ยืนยันโหวต';
/** Asks to confirm a vote for the chosen player. */
export const CONFIRM_PLAYER = (name: string): string => `ยืนยันโหวต ${name}`;
export const NOTE = 'ยืนยันแล้วแก้ไม่ได้ · คะแนนเปิดพร้อมกัน';
export const VOTED = 'โหวตแล้ว รอเพื่อนที่เหลือ';
export const ELIMINATED = 'คุณออกจากเกมแล้ว รอดูผลโหวต';
export const CLOSE = 'จบโหวตเมื่อคนที่เชื่อมต่อโหวตครบ';

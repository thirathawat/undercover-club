import type { GuessVerdict } from './types';

export const YOUR_TITLE = 'โอกาสสุดท้ายของ White Guy';
export const YOUR_DESCRIPTION =
  'ทายได้ครั้งเดียว หากตรงกับคำลับของพลเมือง คุณชนะเกมนี้คนเดียว';
export const TITLE = 'White Guy กำลังทายคำ';
/** Tells the others who is guessing. */
export const DESCRIPTION = (name: string): string =>
  `${name} ถูกโหวตออกและกำลังทายคำลับของพลเมือง`;
export const LABEL = 'ทายคำลับของพลเมือง';
export const PLACEHOLDER = 'พิมพ์คำตอบสุดท้าย';
export const REVIEW = 'ตรวจคำตอบก่อนส่ง';
export const REVIEW_LABEL = 'คำตอบที่กำลังจะส่ง';
/** Sets a guess apart from the words around it. */
export const QUOTED = (text: string): string => `“${text}”`;
export const REVIEW_WARNING = 'ส่งแล้วแก้ไม่ได้ และผลจะเปิดให้ทุกคนเห็น';
export const EDIT = 'กลับไปแก้';
export const CONFIRM = 'ยืนยันคำตอบสุดท้าย';
export const WAITING = 'รอ White Guy ส่งคำตอบสุดท้าย';
export const SKIP = 'ข้ามการทายคำ';
/** Warns what skipping a disconnected White Guy does. */
export const SKIP_WARNING = (name: string): string =>
  `${name} หลุดการเชื่อมต่อ การข้ามจะทำให้คำตอบสุดท้ายไม่ถูกส่ง`;
export const CANCEL_SKIP = 'รอต่อ';
export const CONFIRM_SKIP = 'ยืนยันข้ามการทายคำ';
/** Tells the guess and whether it was right. */
export const VERDICT = ({ label, text, correct }: GuessVerdict): string =>
  `${label} “${text}” — ${correct ? 'ถูกต้อง' : 'ไม่ถูกต้อง'}`;

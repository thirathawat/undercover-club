/** Announces who was voted out. */
export const ELIMINATED = (name: string): string => `${name} ถูกโหวตออก`;
export const WAS_CIVILIAN = 'เป็นพลเมือง';
export const WAS_UNDERCOVER = 'เป็น Undercover';
export const WAS_WHITE_GUY = 'เป็น White Guy';
export const TIE = 'คะแนนเสมอกัน';
export const TIE_DESCRIPTION = 'ยังไม่มีใครออก โหวตใหม่เฉพาะคนที่คะแนนสูงสุด';
export const TIE_ENDED_DESCRIPTION =
  'คนที่คะแนนเสมอเหลือไม่ถึงสองคน จึงเริ่มรอบถัดไปได้เลย';
export const GUESS = 'ทายว่า';
export const NEXT_ROUND = 'เริ่มรอบถัดไป';
export const RUNOFF = 'เริ่มโหวตตัดสิน';
export const WAITING = 'รอเจ้าของห้องเริ่มช่วงถัดไป';
export const DEPARTED = 'ผู้เล่นที่ออก';
/** Counts the votes a player got. */
export const VOTES = (count: number): string => `${count} โหวต`;

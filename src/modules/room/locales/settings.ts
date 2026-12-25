export const TITLE = 'ตั้งค่าเกม';
export const HOST_DESCRIPTION = 'เลือกก่อนเริ่มเกม';
export const GUEST_DESCRIPTION = 'เจ้าของห้องเป็นคนตั้งค่า';
export const CATEGORY = 'หมวดคำลับ';
export const UNDERCOVER_DESCRIPTION = 'ได้คำต่างจากพลเมือง';
export const FEWER_UNDERCOVERS = 'ลดจำนวน Undercover';
export const MORE_UNDERCOVERS = 'เพิ่มจำนวน Undercover';
export const WHITE_GUY_DESCRIPTION = 'ไม่มีคำลับ และได้ทายคำหนึ่งครั้งเมื่อถูกโหวตออก';
export const ENABLE_WHITE_GUY = 'เปิด White Guy';
export const ON = 'เปิดอยู่';
export const OFF = 'ปิดอยู่';
/** Says how many players these settings need. */
export const MINIMUM = (count: number): string => `เกมนี้ต้องมีอย่างน้อย ${count} คน`;
/** Sums up the number of Undercover. */
export const UNDERCOVER_SUMMARY = (count: number): string =>
  `Undercover ${count} คน`;
export const WHITE_GUY_SUMMARY = 'White Guy 1 คน';
export const SUMMARY_SEPARATOR = ' · ';
export const OPEN = 'ดูผู้เล่นและตั้งค่า';

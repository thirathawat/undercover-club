export const TITLE = 'สมุดคำใบ้';
/** Counts the clues in the book. */
export const COUNT = (count: number): string => `${count} คำใบ้`;
export const DESCRIPTION = 'ใครใบ้อะไรไว้ ลองอ่านเทียบกันดู';
export const GAME_FILTER = 'เกม';
export const ALL_GAMES = 'ทุกเกม';
export const ROUND_FILTER = 'รอบ';
export const ALL_ROUNDS = 'ทุกรอบ';
/** Names a round in the filters. */
export const ROUND = (round: number): string => `รอบ ${round}`;
export const PLAYER_FILTER = 'ผู้เล่น';
export const ALL_PLAYERS = 'ทุกคน';
export const SKIPPED = 'ข้ามตา — ผู้เล่นหลุดการเชื่อมต่อ';
export const NO_MATCH = 'ไม่พบคำใบ้ที่เลือก';
export const NO_MATCH_DESCRIPTION = 'ลองเลือกเกม รอบ หรือผู้เล่นอื่น';
export const SHOW_ALL = 'ดูคำใบ้ทั้งหมด';
export const EMPTY = 'คำใบ้แรกกำลังจะมา';
export const EMPTY_DESCRIPTION =
  'เมื่อแต่ละคนพิมพ์คำใบ้ จะบันทึกไว้ที่นี่ ย้อนอ่านได้แม้เริ่มเกมใหม่ในห้องเดิม';
/** Says how many clues are listed, and in what order. */
export const SUMMARY = (count: number): string =>
  `บันทึก ${count} คำใบ้ · เรียงจากเก่าไปใหม่`;

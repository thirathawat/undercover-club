export const CLOSE_DIALOG = 'ปิดหน้าต่าง';
export const LEAVE_TITLE = 'ออกจากวงนี้?';
export const LEAVE_DESCRIPTION =
  'ถ้าเกมเริ่มแล้ว คุณจะออกจากเกมทันทีและกลับมาเล่นรอบนี้ไม่ได้ ประวัติคำใบ้ของคุณยังอยู่ให้เพื่อนดู';
export const LEAVE_CANCEL = 'อยู่ต่อ';
export const LEAVE_CONFIRM = 'ออกจากห้อง';
export const LEAVE_PENDING_TITLE = 'กำลังออกจากห้อง…';
export const LEAVE_PENDING = 'กำลังออกจากห้อง…';
export const LEAVE_FAILURE =
  'ยังยืนยันการออกจากห้องไม่ได้ ปิดหน้าต่างเพื่อตรวจสถานะห้องก่อนลองอีกครั้ง';
/** Asks the host about removing the named player. */
export const REMOVE_TITLE = (name: string): string => `นำ ${name} ออกจากห้อง?`;
/** Tells the host that the named player is being removed. */
export const REMOVE_PENDING_TITLE = (name: string): string =>
  `กำลังนำ ${name} ออกจากห้อง…`;
export const REMOVE_LOBBY_DESCRIPTION = 'เพื่อนต้องเข้าห้องใหม่หากต้องการกลับมาเล่น';
export const REMOVE_GAME_DESCRIPTION = 'เพื่อนจะออกจากเกมนี้ทันที คำใบ้เดิมยังอยู่ในสมุด';
export const REMOVE_CANCEL = 'ยกเลิก';
export const REMOVE_CONFIRM = 'นำออกจากห้อง';
export const REMOVE_PENDING = 'กำลังนำออก…';
export const REMOVE_FAILURE =
  'ยังยืนยันการนำออกไม่ได้ ปิดหน้าต่างเพื่อตรวจรายชื่อก่อนลองอีกครั้ง';

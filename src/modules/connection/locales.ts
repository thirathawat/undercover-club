/** Tells the player how long a text may be. */
export const TEXT_LENGTH = (limit: number): string =>
  `ข้อความต้องมี 1–${limit} ตัวอักษร`;
export const TEXT_UNSUPPORTED = 'ข้อความมีอักขระที่ใช้ไม่ได้';
export const AVATAR_UNKNOWN = 'อวาตาร์ไม่ถูกต้อง';
export const PIN_FORMAT = 'PIN ต้องเป็นตัวเลข 6 หลัก';
export const NAME_TAKEN = 'ชื่อนี้มีคนใช้แล้ว ลองอีกชื่อหนึ่ง';
export const GAME_STARTED = 'เกมเริ่มแล้ว รอเข้าห้องตอนเกมถัดไป';
export const NOT_IN_ROOM = 'คุณไม่ได้อยู่ในห้องนี้แล้ว';
export const SESSION_EXPIRED = 'กลับเข้าห้องไม่ได้ กรุณาเข้าห้องใหม่';
export const RECOVERY_REJECTED = 'กลับเข้าห้องไม่ได้ กรุณาตรวจสอบชื่อและ PIN';
export const RECOVERY_PAUSED = 'ลอง PIN ผิดหลายครั้ง รอ 1 นาทีแล้วลองใหม่';
export const HOST_ONLY = 'เฉพาะเจ้าของห้องเท่านั้น';
export const WRONG_PHASE = 'คำสั่งนี้ใช้ในช่วงนี้ไม่ได้';
export const STAGE_CHANGED = 'สถานะเกมเปลี่ยนแล้ว ลองอีกครั้ง';
/** Tells the host how many players the roles need. */
export const NOT_ENOUGH_PLAYERS = (limit: number): string =>
  `ต้องมีผู้เล่นอย่างน้อย ${limit} คน เพื่อให้พลเมืองเป็นฝ่ายข้างมาก`;
export const CATEGORY_UNKNOWN = 'หมวดคำไม่ถูกต้อง';
export const UNDERCOVER_COUNT = 'เลือก Undercover ได้ 1–3 คน';
export const WHITE_GUY_COUNT = 'เลือก White Guy ได้ 0–1 คน';
export const PLAYERS_DISCONNECTED = 'รอทุกคนกลับมา หรือนำผู้เล่นที่หลุดออกก่อน';
export const HISTORY_FULL = 'ประวัติห้องใกล้เต็ม กรุณาสร้างห้องใหม่';
export const NOT_SPEAKER = 'ยังไม่ถึงตาของคุณ';
export const SPEAKER_CONNECTED = 'ผู้เล่นยังออนไลน์ ให้เขาส่งคำใบ้เอง';
export const ELIMINATED = 'ผู้เล่นที่ออกแล้วโหวตไม่ได้';
export const SELF_VOTE = 'โหวตตัวเองไม่ได้';
export const VOTE_TARGET = 'โหวตผู้เล่นนี้ไม่ได้';
export const ALREADY_VOTED = 'คุณโหวตแล้ว';
export const VOTES_PENDING = 'รอผู้เล่นที่ออนไลน์โหวตให้ครบก่อน';
export const NO_VOTES = 'ยังไม่มีใครโหวต';
export const NOT_GUESSER = 'เฉพาะ White Guy ที่ถูกโหวตออกเท่านั้นที่ทายได้';
export const GUESSER_CONNECTED = 'ผู้เล่นยังออนไลน์ ให้เขาทายเอง';
export const PLAYER_UNKNOWN = 'ไม่พบผู้เล่นนี้';
export const SELF_REMOVAL = 'นำตัวเองออกไม่ได้';
export const PLAYER_CONNECTED = 'นำออกระหว่างเกมได้เฉพาะผู้เล่นที่หลุด';
export const REQUEST_INVALID = 'ข้อมูลไม่ถูกต้อง';
export const TOO_MANY_REQUESTS = 'ส่งเร็วเกินไป รอสักครู่แล้วลองใหม่';
export const ROOM_NOT_FOUND = 'ไม่พบห้องนี้ ห้องอาจหมดอายุแล้ว';
export const ALREADY_IN_ROOM = 'คุณอยู่ในห้องแล้ว ออกจากห้องเดิมก่อน';
export const SERVER_FULL = 'ห้องเต็มชั่วคราว ลองอีกครั้งภายหลัง';
export const UNEXPECTED = 'เกิดข้อผิดพลาด ลองอีกครั้ง';
export const OFFLINE = 'การเชื่อมต่อหลุด กำลังเชื่อมต่อใหม่';
export const CONNECTION_DROPPED = 'การเชื่อมต่อหลุด ตรวจสถานะล่าสุดก่อนลองอีกครั้ง';
export const REQUEST_TIMED_OUT = 'ยังไม่ได้รับคำตอบ ตรวจสถานะล่าสุดก่อนลองอีกครั้ง';
export const MESSAGE_UNREADABLE = 'ข้อมูลจากเซิร์ฟเวอร์ไม่ถูกต้อง';
export const SEAT_NOT_SAVED = 'บันทึกที่นั่งไม่ได้ หากรีเฟรชอาจกลับเข้าห้องเดิมไม่ได้';
export const REMOVED_BY_HOST = 'เจ้าของห้องนำคุณออกจากห้องแล้ว';
export const SEAT_REPLACED = 'ที่นั่งนี้เปิดในอีกแท็บแล้ว กลับไปเล่นที่แท็บล่าสุด';

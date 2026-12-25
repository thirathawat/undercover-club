import { TEXT_MAX_LENGTH } from 'modules/room/pages/RoomPage/constants';
import type { GameRoundParams } from './types';

export const ROOM_TITLE = 'ห้องของเรา';
export const INVITATION = 'ชวนเพื่อนเข้าห้องเดียวกัน';
/** Names a game before its first round. */
export const GAME = (game: number): string => `เกม ${game}`;
/** Names a game and its round. */
export const GAME_ROUND = ({ game, round }: GameRoundParams): string =>
  `เกม ${game} · รอบ ${round}`;
/** Announces whose turn it is. */
export const TURN_OF = (name: string): string => `ตาของ ${name}`;
/** Announces how many have voted. */
export const VOTES_CAST = (count: number): string => `${count} คนโหวตแล้ว`;
/** Shows how much of a clue or guess is used. */
export const TEXT_LENGTH = (count: number): string =>
  `${count}/${TEXT_MAX_LENGTH} ตัวอักษร`;
export const YOU = 'คุณ';
export const HOST = 'เจ้าของห้อง';
export const LOBBY_PHASE = 'รอเพื่อน';
export const REVEAL_PHASE = 'ดูคำลับ';
export const CLUE_PHASE = 'ให้คำใบ้';
export const VOTE_PHASE = 'โหวต';
export const GUESS_PHASE = 'ทายคำสุดท้าย';
export const RESULT_PHASE = 'ผลโหวต';
export const FINISHED_PHASE = 'จบเกม';
export const CIVILIAN = 'พลเมือง';
export const UNDERCOVER = 'Undercover';
export const WHITE_GUY = 'White Guy';
export const MIX = 'รวมมิตร';
export const FOOD = 'ของกิน';
export const PLACES = 'สถานที่';
export const THINGS = 'รอบตัว';
export const NAVIGATION = 'มุมมองห้อง';
export const PLAY_VIEW = 'เกม';
export const HISTORY_VIEW = 'คำใบ้';
export const PEOPLE_VIEW = 'ผู้เล่น';

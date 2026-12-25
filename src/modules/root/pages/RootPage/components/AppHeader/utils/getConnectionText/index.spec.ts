import { describe, expect, it } from 'vitest';
import { PlaceKind } from 'modules/connection/constants';
import buildRoom from 'testUtils/buildRoom';

describe('getConnectionText()', async () => {
  const MOCK_ROOM = buildRoom();

  const { default: getConnectionText } = await import('.');

  it.each`
    name              | place                                                       | label            | announcement
    ${'returning'}    | ${{ at: PlaceKind.Returning, isOnline: false }}             | ${'กลับเข้าห้อง…'}  | ${'กำลังกลับเข้าห้อง'}
    ${'online door'}  | ${{ at: PlaceKind.Door, isOnline: true }}                   | ${'พร้อมเข้าวง'}   | ${'เชื่อมต่อแล้ว'}
    ${'offline door'} | ${{ at: PlaceKind.Door, isOnline: false }}                  | ${'กำลังเชื่อมต่อ…'} | ${'กำลังเชื่อมต่อใหม่'}
    ${'online room'}  | ${{ at: PlaceKind.Room, isOnline: true, room: MOCK_ROOM }}  | ${'พร้อมเข้าวง'}   | ${'เชื่อมต่อแล้ว'}
    ${'offline room'} | ${{ at: PlaceKind.Room, isOnline: false, room: MOCK_ROOM }} | ${'กำลังเชื่อมต่อ…'} | ${'กำลังเชื่อมต่อใหม่'}
  `('should word the $name', ({ place, label, announcement }) => {
    expect(getConnectionText(place)).toEqual({ label, announcement });
  });
});

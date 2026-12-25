import { expect } from '@playwright/test';
import test from 'e2e/fixtures/test';

test('a reload returns to the same seat', async ({ gather }) => {
  const { guests } = await gather('มิ้นท์', 'บีม');
  const [guest] = guests;

  await guest.page.reload();

  await expect(guest.room.title).toBeVisible();
  await expect(guest.room.playerCount(2)).toBeVisible();
  await guest.room.show('ผู้เล่น');
  await expect(
    guest.page.getByRole('listitem').filter({ hasText: 'บีมคุณ' }),
  ).toBeVisible();
});

test('a dropped connection comes back to the room by itself', async ({
  openPhone,
}) => {
  const mint = await openPhone('มิ้นท์');
  const drops: (() => Promise<void>)[] = [];
  await mint.page.routeWebSocket('/ws', (socket) => {
    socket.connectToServer();
    drops.push(() => socket.close());
  });
  await mint.createRoom();
  await expect(mint.room.leaveButton).toBeEnabled();

  await drops[0]?.();

  await expect(mint.page.getByText('กำลังเชื่อมต่อใหม่')).toBeAttached();
  await expect(mint.page.getByText('เชื่อมต่อแล้ว')).toBeAttached();
  await expect(mint.room.title).toBeVisible();
  expect(drops).toHaveLength(2);
});

test('another phone takes the seat over with the PIN', async ({
  gather,
  openPhone,
}) => {
  const { host, invitation } = await gather('มิ้นท์');
  const newPhone = await openPhone('มิ้นท์');

  await newPhone.recoverSeat(invitation);

  await expect(host.alert).toContainText('ที่นั่งนี้เปิดในอีกแท็บแล้ว');
  await expect(host.entry.nameField).toBeVisible();
});

test('leaving hands the room to the next player', async ({ gather }) => {
  const { host, guests } = await gather('มิ้นท์', 'บีม');
  const [guest] = guests;
  await expect(guest.page.getByText('รอเจ้าของห้องเริ่มเกม')).toBeVisible();

  await host.leaveRoom();

  await expect(host.page).toHaveURL('/');
  await expect(guest.stage.startButton).toBeVisible();
});

test('the host removes a player, who is told so', async ({ gather }) => {
  const { host, guests } = await gather('มิ้นท์', 'บีม');
  const [guest] = guests;

  await host.room.show('ผู้เล่น');
  await host.room.removeButton('บีม').click();
  await host.confirmInDialog('นำออกจากห้อง');

  await expect(host.room.removeButton('บีม')).toBeHidden();
  await expect(guest.alert).toContainText('เจ้าของห้องนำคุณออกจากห้องแล้ว');
  await expect(guest.alert).toBeFocused();
});

test('an invitation outlives the seat of an earlier room', async ({
  gather,
  openPhone,
}) => {
  const { invitation } = await gather('มิ้นท์');
  const beam = await openPhone('บีม');
  await beam.rememberLostSeat();

  await beam.page.goto(invitation);
  await expect(beam.alert).toContainText('ไม่พบห้องนี้');
  await expect(beam.alert).toBeFocused();

  await beam.submitJoinForm();
  await expect(beam.room.playerCount(2)).toBeVisible();
});

test('a player whose browser refuses storage is told so', async ({
  openPhone,
}) => {
  const mint = await openPhone('มิ้นท์');
  await mint.refuseStorage();

  await mint.createRoom();

  await expect(mint.alert).toContainText('บันทึกที่นั่งไม่ได้');
  await expect(mint.alert).toBeFocused();
});

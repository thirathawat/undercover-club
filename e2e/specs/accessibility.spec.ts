import { expect } from '@playwright/test';
import test from 'e2e/fixtures/test';
import { giveClues, startGame } from 'e2e/flows/game';

test('entering a room moves the focus to its title', async ({ openPhone }) => {
  const mint = await openPhone('มิ้นท์');

  await mint.createRoom();

  await expect(mint.room.title).toBeFocused();
});

test('a dialog holds the keyboard and gives the focus back', async ({
  page,
}) => {
  await page.goto('/');
  const rules = page.getByRole('button', { name: 'วิธีเล่น' });
  await rules.click();
  const dialog = page.getByRole('dialog');
  await expect(dialog.getByRole('heading', { level: 2 })).toBeFocused();

  await page.keyboard.press('Escape');

  await expect(dialog).toBeHidden();
  await expect(rules).toBeFocused();
});

test('a dialog that waits for the server stays open on Escape', async ({
  openPhone,
}) => {
  const mint = await openPhone('มิ้นท์');
  await mint.page.routeWebSocket('/ws', (socket) => {
    const server = socket.connectToServer();
    socket.onMessage((message) => {
      if (!message.toString().includes('"leave"')) {
        server.send(message);
      }
    });
  });
  await mint.createRoom();
  await mint.room.leaveButton.click();
  const dialog = mint.page.getByRole('dialog');
  await dialog.getByRole('button', { name: 'ออกจากห้อง' }).click();
  await expect(dialog).toHaveAttribute('aria-busy', 'true');

  // NOTE: The browser asks the page the first times, then closes the dialog itself.
  for (let press = 0; press < 5; press += 1) {
    await mint.page.keyboard.press('Escape');
  }

  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole('heading', { level: 2 })).toBeFocused();
});

test('each view and stage moves the focus to its title', async ({ gather }) => {
  const { host, phones } = await gather('มิ้นท์', 'บีม', 'ฟ้า');

  await host.room.show('ผู้เล่น');
  await expect(host.stage.title('เพื่อนในวง')).toBeFocused();
  await host.room.show('คำใบ้');
  await expect(host.stage.title('สมุดคำใบ้')).toBeFocused();
  await host.room.show('เกม');
  await expect(host.stage.title('พร้อมจับสายลับหรือยัง?')).toBeFocused();

  await startGame(host, phones);
  await giveClues(phones);
  for (const phone of phones) {
    await expect(phone.stage.title('ใครได้คำไม่เหมือนพวกเรา?')).toBeFocused();
  }
});

test('voting leaves the focus on the title', async ({ gather }) => {
  const { host, phones } = await gather('มิ้นท์', 'บีม', 'ฟ้า');
  await startGame(host, phones);
  await giveClues(phones);

  await host.stage.voteFor('บีม');

  await expect(host.stage.title('ใครได้คำไม่เหมือนพวกเรา?')).toBeFocused();
});

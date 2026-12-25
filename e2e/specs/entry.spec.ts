import { expect } from '@playwright/test';
import test from 'e2e/fixtures/test';

test('the server delivers the built app', async ({ page }) => {
  await page.goto('/');

  await expect(page).toHaveTitle('Undercover Club — ใครกันที่ไม่ใช่พวกเรา?');
  await expect(page.getByLabel('ชื่อเล่น')).toBeVisible();
});

test('a taken name is refused and can be corrected in place', async ({
  gather,
  openPhone,
}) => {
  const { invitation, host } = await gather('มิ้นท์');
  const namesake = await openPhone('มิ้นท์');

  await namesake.askToJoin(invitation);
  await expect(namesake.alert).toContainText('ชื่อนี้มีคนใช้แล้ว ลองอีกชื่อหนึ่ง');

  await namesake.entry.nameField.fill('บีม');
  await namesake.entry.submit('เข้าห้อง');
  await expect(namesake.room.title).toBeVisible();
  await expect(host.room.playerCount(2)).toBeVisible();
});

test('the copied invitation leads to the same room', async ({
  gather,
  openPhone,
}) => {
  const { host } = await gather('มิ้นท์');
  await host.page
    .context()
    .grantPermissions(['clipboard-read', 'clipboard-write']);

  await host.button('ชวนเพื่อน').click();
  await expect(host.button('คัดลอกแล้ว')).toBeVisible();
  const invitation = await host.page.evaluate(() =>
    navigator.clipboard.readText(),
  );
  const guest = await openPhone('บีม');
  await guest.join(invitation);

  await expect(host.room.playerCount(2)).toBeVisible();
});

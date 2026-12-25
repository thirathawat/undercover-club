import { expect, type Page } from '@playwright/test';
import test from 'e2e/fixtures/test';
import { findSpeaker, giveClues, startGame } from 'e2e/flows/game';

const longestName = 'ก'.repeat(20);

async function expectNoSidewaysScroll(page: Page) {
  const overflow = () =>
    page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    );
  await expect.poll(overflow).toBeLessThanOrEqual(0);
}

for (const width of [320, 390, 1280]) {
  test(`the door and the lobby fit a ${width}px wide screen`, async ({
    openPhone,
  }) => {
    const phone = await openPhone(longestName);
    await phone.page.setViewportSize({ width, height: 800 });
    await phone.page.goto('/');
    await expect(phone.entry.nameField).toBeVisible();
    await expectNoSidewaysScroll(phone.page);

    await phone.createRoom();
    for (const view of ['คำใบ้', 'ผู้เล่น', 'เกม'] as const) {
      await phone.room.show(view);
      await expectNoSidewaysScroll(phone.page);
    }
  });
}

test('a game with long names fits a 320px wide screen', async ({ gather }) => {
  const { host, phones } = await gather(longestName, 'ข'.repeat(20), 'ฟ้า');
  await host.page.setViewportSize({ width: 320, height: 640 });

  await startGame(host, phones);
  await findSpeaker(phones);
  await expectNoSidewaysScroll(host.page);

  await giveClues(phones);
  await expect(host.stage.title('ใครได้คำไม่เหมือนพวกเรา?')).toBeVisible();
  await expectNoSidewaysScroll(host.page);
  await host.room.show('คำใบ้');
  await expectNoSidewaysScroll(host.page);
});

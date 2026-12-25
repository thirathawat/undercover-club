import { expect } from '@playwright/test';
import test from 'e2e/fixtures/test';
import {
  findGuessSkipper,
  findGuestSpeaker,
  findSpeaker,
  giveClues,
  startGame,
  startWhiteGuyGame,
  voteOut,
} from 'e2e/flows/game';

test('civilians catch the Undercover and play again', async ({ gather }) => {
  const { host, phones } = await gather('มิ้นท์', 'บีม', 'ฟ้า');
  const { undercover, civilianWord, undercoverWord } = await startGame(
    host,
    phones,
  );
  await giveClues(phones);

  await voteOut(undercover, phones);

  for (const phone of phones) {
    await expect(phone.stage.title('พลเมืองชนะ!')).toBeVisible();
    await expect(
      phone.page.getByText(civilianWord, { exact: true }),
    ).toBeVisible();
    await expect(
      phone.page.getByText(undercoverWord, { exact: true }),
    ).toBeVisible();
  }

  await host.button('เล่นอีกเกม').click();
  await expect(host.stage.startButton).toBeEnabled();
  await host.room.show('คำใบ้');
  for (const { name } of phones) {
    await expect(
      host.page.getByText(`คำใบ้ของ${name}`, { exact: true }),
    ).toBeVisible();
  }
});

test('the Undercover wins by surviving two rounds', async ({ gather }) => {
  const { host, phones } = await gather('มิ้นท์', 'บีม', 'ฟ้า', 'นัท');
  const { civilians, undercover } = await startGame(host, phones);
  const [first, second] = civilians;
  await giveClues(phones);
  await voteOut(first, phones);
  await expect(host.stage.title(`${first.name} ถูกโหวตออก`)).toBeVisible();

  await host.stage.nextRoundButton.click();

  const survivors = phones.filter((phone) => phone !== first);
  await expect(
    first.page.getByText('คุณออกจากเกมแล้ว ดูเพื่อนเล่นต่อและย้อนดูคำใบ้ได้'),
  ).toBeVisible();
  await giveClues(survivors);
  await expect(first.page.getByText('คุณออกจากเกมแล้ว รอดูผลโหวต')).toBeVisible();
  await expect(first.stage.ballot).toBeHidden();
  await expect(undercover.stage.ballot).toBeVisible();
  await voteOut(second, survivors);

  for (const phone of phones) {
    await expect(phone.stage.title('Undercover ชนะ!')).toBeVisible();
  }
});

test('a tied vote is settled in a runoff', async ({ gather }) => {
  const { host, phones } = await gather('มิ้นท์', 'บีม', 'ฟ้า');
  const { undercover } = await startGame(host, phones);
  await giveClues(phones);

  for (const [index, phone] of phones.entries()) {
    const next = phones[(index + 1) % phones.length] ?? host;
    await phone.stage.voteFor(next.name);
  }
  await expect(host.stage.title('คะแนนเสมอกัน')).toBeVisible();
  await host.button('เริ่มโหวตตัดสิน').click();
  await expect(host.stage.title('คะแนนเสมอ โหวตตัดสินกัน')).toBeVisible();
  await voteOut(undercover, phones);

  await expect(host.stage.title('พลเมืองชนะ!')).toBeVisible();
});

test('an eliminated White Guy wins with the right guess', async ({
  gather,
}) => {
  const { host, phones } = await gather('มิ้นท์', 'บีม', 'ฟ้า', 'นัท', 'พลอย');
  const { whiteGuy, civilianWord } = await startWhiteGuyGame(host, phones);
  await giveClues(phones);
  await voteOut(whiteGuy, phones);

  await whiteGuy.stage.guessWord(civilianWord);

  for (const phone of phones) {
    await expect(phone.stage.title('White Guy ชนะ!')).toBeVisible();
    await expect(
      phone.page.getByText(`คำตอบสุดท้าย: “${civilianWord}” — ถูกต้อง`),
    ).toBeVisible();
  }
});

test('the host skips a speaker whose phone is gone', async ({ gather }) => {
  const { host, guests, phones } = await gather('มิ้นท์', 'บีม', 'ฟ้า');
  await startGame(host, phones);
  const speaker = await findGuestSpeaker(host, guests);

  await speaker.page.close();
  await host.button('ข้ามตาผู้เล่นที่หลุด').click();

  await expect(host.stage.title(`ตาของ ${speaker.name}`)).toBeHidden();
  await host.room.show('คำใบ้');
  await expect(host.page.getByText('ข้ามตา — ผู้เล่นหลุดการเชื่อมต่อ')).toBeVisible();
});

test('the host closes a vote that waits for a phone that is gone', async ({
  gather,
}) => {
  const { host, guests, phones } = await gather('มิ้นท์', 'บีม', 'ฟ้า');
  const [voter, absentee] = guests;
  await startGame(host, phones);
  await giveClues(phones);
  await absentee.page.close();
  await host.stage.voteFor(voter.name);
  await voter.stage.voteFor(host.name);
  await expect(host.page.getByText('2 / 3 คนโหวตแล้ว')).toBeVisible();

  await host.stage.closeVoteButton.click();

  await expect(host.stage.title('คะแนนเสมอกัน')).toBeVisible();
  await expect(voter.stage.title('คะแนนเสมอกัน')).toBeVisible();
});

test('the game goes on without the guess of a White Guy who is gone', async ({
  gather,
}) => {
  const { host, phones } = await gather('มิ้นท์', 'บีม', 'ฟ้า', 'นัท', 'พลอย');
  const { whiteGuy } = await startWhiteGuyGame(host, phones);
  await giveClues(phones);
  await voteOut(whiteGuy, phones);
  await expect(whiteGuy.stage.title('โอกาสสุดท้ายของ White Guy')).toBeVisible();

  await whiteGuy.page.close();
  const others = phones.filter((phone) => phone !== whiteGuy);
  const skipper = await findGuessSkipper(others);
  await skipper.stage.skipGuess();
  await expect(skipper.stage.title(`${whiteGuy.name} ถูกโหวตออก`)).toBeVisible();
  await skipper.stage.nextRoundButton.click();

  await findSpeaker(others);
});

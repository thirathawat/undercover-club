import { expect, type Locator, type Page } from '@playwright/test';

/** The game in a room: the secret and what each stage asks of a player. */
export default class StageScreen {
  readonly startButton: Locator;
  readonly clueField: Locator;
  readonly ballot: Locator;
  readonly closeVoteButton: Locator;
  readonly nextRoundButton: Locator;
  readonly skipGuessButton: Locator;

  constructor(private readonly page: Page) {
    this.startButton = this.button('เริ่มเกม');
    this.clueField = page.getByLabel('คำใบ้ของคุณ');
    this.ballot = page.getByRole('group', { name: 'เลือกผู้เล่นที่สงสัย' });
    this.closeVoteButton = this.button('จบโหวตเมื่อคนที่เชื่อมต่อโหวตครบ');
    this.nextRoundButton = this.button('เริ่มรอบถัดไป');
    this.skipGuessButton = this.button('ข้ามการทายคำ');
  }

  /** Finds the title of a stage or a view. */
  title(name: string): Locator {
    return this.page.getByRole('heading', { level: 2, name, exact: true });
  }

  /** Reads the secret and says ready. Returns the word, or the White Guy text. */
  async readSecret(): Promise<string> {
    const card = this.page.getByRole('region', { name: 'คำลับส่วนตัว' });
    const secret = card.getByRole('strong');
    await expect(secret).toHaveText('••••••');
    await card.getByRole('button', { name: /^ดู/ }).click();
    await expect(secret).not.toHaveText('••••••');
    const text = await secret.innerText();
    await this.page.getByRole('button', { name: /พร้อมเล่น$/ }).click();
    return text;
  }

  /** Gives the clue and waits until the turn is over. */
  async giveClue(text: string): Promise<void> {
    await this.clueField.fill(text);
    await this.button('ส่งคำใบ้').click();
    await expect(this.clueField).toBeHidden();
  }

  /** Chooses a player and confirms the vote. */
  async voteFor(name: string): Promise<void> {
    await this.button(name).click();
    await this.button(`ยืนยันโหวต ${name}`).click();
  }

  /** Sends White Guy's only guess. */
  async guessWord(word: string): Promise<void> {
    await this.page.getByLabel('ทายคำลับของพลเมือง').fill(word);
    await this.button('ตรวจคำตอบก่อนส่ง').click();
    await this.button('ยืนยันคำตอบสุดท้าย').click();
  }

  /** Goes on without the guess of a White Guy who is gone. */
  async skipGuess(): Promise<void> {
    await this.skipGuessButton.click();
    await this.button('ยืนยันข้ามการทายคำ').click();
  }

  private button(name: string): Locator {
    return this.page.getByRole('button', { name, exact: true });
  }
}

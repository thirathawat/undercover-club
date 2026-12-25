import type { Locator, Page } from '@playwright/test';

/** The screen before a room: creating, joining and returning to a seat. */
export default class EntryScreen {
  readonly nameField: Locator;
  private readonly newPinField: Locator;
  private readonly pinField: Locator;

  constructor(private readonly page: Page) {
    this.nameField = page.getByLabel('ชื่อเล่น');
    this.newPinField = page.getByLabel('ตั้ง PIN 6 หลัก');
    this.pinField = page.getByLabel('PIN 6 หลัก');
  }

  /** Fills in the form of a player who has no seat yet. */
  async fillNewSeat(name: string, pin: string): Promise<void> {
    await this.nameField.fill(name);
    await this.newPinField.fill(pin);
  }

  /** Fills in the form of a player who returns to their seat. */
  async fillExistingSeat(name: string, pin: string): Promise<void> {
    await this.page
      .getByRole('button', { name: 'กลับเข้าห้องเดิม', exact: true })
      .click();
    await this.nameField.fill(name);
    await this.pinField.fill(pin);
  }

  /** The mode switch above the form has buttons with the same names. */
  async submit(label: string): Promise<void> {
    await this.page
      .locator('form')
      .getByRole('button', { name: label })
      .click();
  }
}

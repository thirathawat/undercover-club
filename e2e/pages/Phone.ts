import { expect, type Locator, type Page } from '@playwright/test';
import EntryScreen from 'e2e/pages/EntryScreen';
import RoomScreen from 'e2e/pages/RoomScreen';
import StageScreen from 'e2e/pages/StageScreen';

const pin = '012345';

/** One friend's phone: its screens, and the steps that cross them. */
export default class Phone {
  readonly entry: EntryScreen;
  readonly room: RoomScreen;
  readonly stage: StageScreen;
  readonly alert: Locator;

  constructor(
    readonly page: Page,
    readonly name: string,
  ) {
    this.entry = new EntryScreen(page);
    this.room = new RoomScreen(page);
    this.stage = new StageScreen(page);
    this.alert = page.getByRole('alert');
  }

  /** Finds a button by its whole name, wherever it is on the page. */
  button(name: string): Locator {
    return this.page.getByRole('button', { name, exact: true });
  }

  /** Creates a room and returns its invitation link. */
  async createRoom(): Promise<string> {
    await this.page.goto('/');
    await this.entry.fillNewSeat(this.name, pin);
    await this.entry.submit('สร้างห้อง');
    await expect(this.room.title).toBeVisible();
    await expect(this.page).toHaveURL(/\?room=[A-Z2-9]{6}$/);
    return this.page.url();
  }

  /** Opens the invitation and sends the join form, which may be refused. */
  async askToJoin(invitation: string): Promise<void> {
    await this.page.goto(invitation);
    await this.submitJoinForm();
  }

  /** Fills in and sends the join form that is on screen. */
  async submitJoinForm(): Promise<void> {
    await this.entry.fillNewSeat(this.name, pin);
    await this.entry.submit('เข้าห้อง');
  }

  /** Joins the room and waits until it shows. */
  async join(invitation: string): Promise<void> {
    await this.askToJoin(invitation);
    await expect(this.room.title).toBeVisible();
  }

  /** Makes the browser refuse to store anything from the next page on. */
  async refuseStorage(): Promise<void> {
    await this.page.addInitScript(() => {
      Storage.prototype.setItem = () => {
        throw new DOMException('refused', 'QuotaExceededError');
      };
    });
  }

  /** Leaves this tab with the seat of a room that no longer exists. */
  async rememberLostSeat(): Promise<void> {
    await this.page.goto('/');
    await this.page.evaluate(() =>
      sessionStorage.setItem(
        'undercover-club:connection.seat',
        JSON.stringify({ code: 'GONE22', playerId: 'gone', token: 'gone' }),
      ),
    );
  }

  /** Takes over this player's seat with their PIN. */
  async recoverSeat(invitation: string): Promise<void> {
    await this.page.goto(invitation);
    await this.entry.fillExistingSeat(this.name, pin);
    await this.entry.submit('กลับเข้าห้องเดิม');
    await expect(this.room.title).toBeVisible();
  }

  /** Leaves the room for good and returns to the door. */
  async leaveRoom(): Promise<void> {
    await this.room.leaveButton.click();
    await this.confirmInDialog('ออกจากห้อง');
    await expect(this.entry.nameField).toBeVisible();
  }

  /** Presses a button in the open dialog and waits until it closes. */
  async confirmInDialog(label: string): Promise<void> {
    const dialog = this.page.getByRole('dialog');
    await dialog.getByRole('button', { name: label }).click();
    await expect(dialog).toBeHidden();
  }
}

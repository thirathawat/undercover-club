import type { Locator, Page } from '@playwright/test';

/** What stays on screen in a room whatever the stage: title, views, players. */
export default class RoomScreen {
  readonly title: Locator;
  readonly leaveButton: Locator;

  constructor(private readonly page: Page) {
    this.title = page.getByRole('heading', { name: 'ห้องของเรา' });
    this.leaveButton = this.button('ออกจากห้อง');
  }

  /** Finds the lobby's count of players. */
  playerCount(count: number): Locator {
    return this.page.getByText(`${count} คนในห้อง`);
  }

  /** Finds the host's button that removes a player. */
  removeButton(name: string): Locator {
    return this.button(`นำ ${name} ออก`);
  }

  /** Opens one of the three views. */
  async show(view: 'เกม' | 'คำใบ้' | 'ผู้เล่น'): Promise<void> {
    await this.button(view).click();
  }

  private button(name: string): Locator {
    return this.page.getByRole('button', { name, exact: true });
  }
}

import { expect, type Locator } from '@playwright/test';
import type Phone from 'e2e/pages/Phone';

const whiteGuyText = 'คุณคือ White Guy';

/** What everyone was dealt, found out by looking at every phone. */
export interface Deal {
  civilians: [Phone, Phone, ...Phone[]];
  undercover: Phone;
  whiteGuy: Phone | undefined;
  civilianWord: string;
  undercoverWord: string;
}

/** Starts the game and lets everyone read their secret. */
export async function startGame(host: Phone, phones: Phone[]): Promise<Deal> {
  await host.stage.startButton.click();
  const holders = new Map<string, Phone[]>();
  for (const phone of phones) {
    const secret = await phone.stage.readSecret();
    holders.set(secret, [...(holders.get(secret) ?? []), phone]);
  }

  const [whiteGuy] = holders.get(whiteGuyText) ?? [];
  holders.delete(whiteGuyText);
  const [common, odd] = [...holders].sort(
    ([, first], [, second]) => second.length - first.length,
  );
  const undercover = odd?.[1][0];
  const [first, second, ...others] = common?.[1] ?? [];
  if (!common || !odd || !undercover || !first || !second) {
    throw new Error(
      `the deal has no Undercover or too few civilians: ${[...holders.keys()].join()}`,
    );
  }
  return {
    civilians: [first, second, ...others],
    undercover,
    whiteGuy,
    civilianWord: common[0],
    undercoverWord: odd[0],
  };
}

/** Turns White Guy on in the lobby and starts the game. */
export async function startWhiteGuyGame(
  host: Phone,
  phones: Phone[],
): Promise<Deal & { whiteGuy: Phone }> {
  await host.room.show('ผู้เล่น');
  const toggle = host.button('เปิด White Guy');
  await toggle.click();
  await expect(toggle).toHaveText('เปิดอยู่');
  await host.room.show('เกม');
  const { whiteGuy, ...deal } = await startGame(host, phones);
  if (!whiteGuy) {
    throw new Error('nobody was dealt White Guy');
  }
  return { ...deal, whiteGuy };
}

/** Waits until one of the phones shows what is looked for. */
async function findPhone(
  phones: Phone[],
  target: (phone: Phone) => Locator,
  message: string,
): Promise<Phone> {
  let found: Phone | undefined;
  await expect
    .poll(
      async () => {
        const visible = await Promise.all(
          phones.map((phone) => target(phone).isVisible()),
        );
        found = phones[visible.indexOf(true)];
        return found;
      },
      { message },
    )
    .toBeDefined();
  if (!found) {
    throw new Error(message);
  }
  return found;
}

/** Waits until one of the phones has the turn. The server picks the order. */
export function findSpeaker(waiting: Phone[]): Promise<Phone> {
  return findPhone(
    waiting,
    ({ stage }) => stage.clueField,
    'one of the phones gets the turn',
  );
}

/**
 * Waits until one of the phones may skip the guess. That is the host's, or the
 * next host's when the host was the White Guy whose phone is gone.
 */
export function findGuessSkipper(phones: Phone[]): Promise<Phone> {
  return findPhone(
    phones,
    ({ stage }) => stage.skipGuessButton,
    'one of the phones may skip the guess',
  );
}

/** Waits for a guest's turn; a host who comes first gives their clue. */
export async function findGuestSpeaker(
  host: Phone,
  guests: Phone[],
): Promise<Phone> {
  const speaker = await findSpeaker([host, ...guests]);
  if (speaker !== host) {
    return speaker;
  }
  await host.stage.giveClue('คำใบ้แรก');
  return findSpeaker(guests);
}

/** Every phone gives one clue, named after its player. */
export async function giveClues(phones: Phone[]): Promise<void> {
  let waiting = phones;
  while (waiting.length > 0) {
    const speaker = await findSpeaker(waiting);
    await speaker.stage.giveClue(`คำใบ้ของ${speaker.name}`);
    waiting = waiting.filter((phone) => phone !== speaker);
  }
}

/** Everyone votes for the suspect, who votes for someone else. */
export async function voteOut(suspect: Phone, phones: Phone[]): Promise<void> {
  const [other] = phones.filter((phone) => phone !== suspect);
  if (!other) {
    throw new Error('a vote needs two players');
  }
  for (const phone of phones) {
    await phone.stage.voteFor(phone === suspect ? other.name : suspect.name);
  }
}

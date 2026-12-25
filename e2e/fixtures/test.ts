import { test as base } from '@playwright/test';
import Phone from 'e2e/pages/Phone';

/** One value for each item of a tuple. */
type Each<Items extends string[], Value> = { [Index in keyof Items]: Value };

/** A new room and the phones in it. */
interface Friends<GuestNames extends string[]> {
  host: Phone;
  guests: Each<GuestNames, Phone>;
  phones: Phone[];
  invitation: string;
}

/** What a spec can ask for. */
interface Fixtures {
  /** Opens another phone with its own storage; it is closed after the test. */
  openPhone: (name: string) => Promise<Phone>;
  /** Seats one phone per name in a new room; the first one is the host. */
  gather: <GuestNames extends string[]>(
    hostName: string,
    ...guestNames: GuestNames
  ) => Promise<Friends<GuestNames>>;
}

const test = base.extend<Fixtures>({
  openPhone: async ({ browser }, use) => {
    const phones: Phone[] = [];
    await use(async (name) => {
      const context = await browser.newContext();
      const phone = new Phone(await context.newPage(), name);
      phones.push(phone);
      return phone;
    });
    await Promise.all(phones.map(({ page }) => page.context().close()));
  },

  gather: async ({ openPhone }, use) => {
    await use(async (hostName, ...guestNames) => {
      const host = await openPhone(hostName);
      const invitation = await host.createRoom();
      const guests: Phone[] = [];
      for (const name of guestNames) {
        const guest = await openPhone(name);
        await guest.join(invitation);
        guests.push(guest);
      }
      return {
        host,
        guests: guests as Each<typeof guestNames, Phone>,
        phones: [host, ...guests],
        invitation,
      };
    });
  },
});

export default test;

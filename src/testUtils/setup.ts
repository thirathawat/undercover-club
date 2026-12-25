import { cleanup } from '@testing-library/react';
import { afterEach } from 'vitest';

afterEach(cleanup);

// NOTE: jsdom has no modal dialogs, so only the open state is imitated.
/** Opens the dialog, as far as a spec can see. */
HTMLDialogElement.prototype.showModal ??= function showModal() {
  this.open = true;
};
/** Closes the dialog again. */
HTMLDialogElement.prototype.close ??= function close() {
  this.open = false;
};

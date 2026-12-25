import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { RequestType } from 'modules/connection/constants';
import useEntryMode from '.';

describe('useEntryMode()', () => {
  // NOTE: Focus moves between elements that appear with the mode, so the hook is read through a real screen.
  function Screen({ invitedCode }: { invitedCode?: string }) {
    const {
      mode,
      setMode,
      startRecovery,
      cancelRecovery,
      recoveryTitleRef,
      recoverButtonRef,
    } = useEntryMode(invitedCode);

    return (
      <>
        <output>{mode}</output>
        <button type="button" onClick={() => setMode(RequestType.Join)}>
          join
        </button>
        {mode === RequestType.Join && (
          <button ref={recoverButtonRef} type="button" onClick={startRecovery}>
            recover
          </button>
        )}
        {mode === RequestType.Recover && (
          <>
            <h2 ref={recoveryTitleRef} tabIndex={-1}>
              title
            </h2>
            <button type="button" onClick={cancelRecovery}>
              cancel
            </button>
          </>
        )}
      </>
    );
  }

  const mode = () => screen.getByRole('status').textContent;

  describe('no invitation code', () => {
    it('should start with creating a room', () => {
      render(<Screen />);

      expect(mode()).toBe('create');
    });

    it('should change to the chosen mode', async () => {
      const user = userEvent.setup();
      render(<Screen />);

      await user.click(screen.getByRole('button', { name: 'join' }));

      expect(mode()).toBe('join');
    });
  });

  describe('an empty invitation code', () => {
    it('should start with creating a room', () => {
      render(<Screen invitedCode="" />);

      expect(mode()).toBe('create');
    });
  });

  describe('an invitation code', () => {
    it('should start with joining', () => {
      render(<Screen invitedCode="ABC234" />);

      expect(mode()).toBe('join');
    });
  });

  describe('recovery is started', () => {
    it('should change to recovery and focus its title', async () => {
      const user = userEvent.setup();
      render(<Screen invitedCode="ABC234" />);

      await user.click(screen.getByRole('button', { name: 'recover' }));

      expect(mode()).toBe('recover');
      expect(document.activeElement).toBe(screen.getByRole('heading'));
    });
  });

  describe('recovery is cancelled', () => {
    it('should go back to joining and focus the recovery button', async () => {
      const user = userEvent.setup();
      render(<Screen invitedCode="ABC234" />);
      await user.click(screen.getByRole('button', { name: 'recover' }));

      await user.click(screen.getByRole('button', { name: 'cancel' }));

      expect(mode()).toBe('join');
      expect(document.activeElement).toBe(
        screen.getByRole('button', { name: 'recover' }),
      );
    });
  });
});

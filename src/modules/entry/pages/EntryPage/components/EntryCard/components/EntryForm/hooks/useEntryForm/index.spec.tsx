import { fireEvent, render, screen } from '@testing-library/react';
import userEvent, { type UserEvent } from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { RequestType } from 'modules/connection/constants';
import useEntryForm from '.';
import type { UseEntryFormParams } from './types';

describe('useEntryForm()', () => {
  const onEnterSpy = vi.fn<UseEntryFormParams['onEnter']>();

  // NOTE: The PIN is read from the form itself, so the hook is used on a real one.
  function Form(params: UseEntryFormParams) {
    const { name, setName, code, setCode, avatar, setAvatar, handleSubmit } =
      useEntryForm(params);

    return (
      <form aria-label="entry" onSubmit={handleSubmit}>
        <input
          aria-label="name"
          value={name}
          onChange={(event) => setName(event.target.value)}
        />
        <input
          aria-label="code"
          value={code}
          onChange={(event) => setCode(event.target.value)}
        />
        <input aria-label="pin" name="pin" />
        <output>{avatar}</output>
        <button type="button" onClick={() => setAvatar(2)}>
          avatar
        </button>
        <button type="submit">send</button>
      </form>
    );
  }

  const field = (label: string) =>
    screen.getByLabelText<HTMLInputElement>(label);
  const avatar = () => screen.getByRole('status').textContent;
  const send = (user: UserEvent) =>
    user.click(screen.getByRole('button', { name: 'send' }));
  const fill = async (user: UserEvent, values: Record<string, string>) => {
    for (const [label, value] of Object.entries(values)) {
      await user.type(field(label), value);
    }
  };

  describe('no invitation code', () => {
    it('should start with empty fields and the first avatar', () => {
      render(<Form mode={RequestType.Create} onEnter={onEnterSpy} />);

      expect(field('name').value).toBe('');
      expect(field('code').value).toBe('');
      expect(avatar()).toBe('0');
    });
  });

  describe('an invitation code', () => {
    it('should fill in the code and join with it', async () => {
      const user = userEvent.setup();
      render(
        <Form
          mode={RequestType.Join}
          invitedCode="ABC234"
          onEnter={onEnterSpy}
        />,
      );
      expect(field('code').value).toBe('ABC234');
      await fill(user, { name: 'Mint', pin: '012345' });

      await send(user);

      expect(onEnterSpy).toHaveBeenCalledExactlyOnceWith({
        type: 'join',
        code: 'ABC234',
        name: 'Mint',
        avatar: 0,
        pin: '012345',
      });
    });
  });

  describe('mode is create', () => {
    it('should send the trimmed name, the avatar and the PIN', async () => {
      const user = userEvent.setup();
      render(<Form mode={RequestType.Create} onEnter={onEnterSpy} />);
      await fill(user, { name: '  มิ้นท์ ', code: 'ABC234', pin: '012345' });
      await user.click(screen.getByRole('button', { name: 'avatar' }));

      await send(user);

      expect(onEnterSpy).toHaveBeenCalledExactlyOnceWith({
        type: 'create',
        name: 'มิ้นท์',
        avatar: 2,
        pin: '012345',
      });
    });

    it('should keep the browser from submitting the form', () => {
      render(<Form mode={RequestType.Create} onEnter={onEnterSpy} />);

      const isLeftToBrowser = fireEvent.submit(
        screen.getByRole('form', { name: 'entry' }),
      );

      expect(isLeftToBrowser).toBe(false);
    });
  });

  describe('mode is join', () => {
    it('should send the code, name, avatar and PIN', async () => {
      const user = userEvent.setup();
      render(<Form mode={RequestType.Join} onEnter={onEnterSpy} />);
      await fill(user, { code: 'XYZ789', name: 'Beam ', pin: '654321' });
      await user.click(screen.getByRole('button', { name: 'avatar' }));

      await send(user);

      expect(onEnterSpy).toHaveBeenCalledExactlyOnceWith({
        type: 'join',
        code: 'XYZ789',
        name: 'Beam',
        avatar: 2,
        pin: '654321',
      });
    });
  });

  describe('mode is recover', () => {
    it('should send the code, name and PIN but no avatar', async () => {
      const user = userEvent.setup();
      render(<Form mode={RequestType.Recover} onEnter={onEnterSpy} />);
      await fill(user, { code: 'ABC234', name: 'Mint', pin: '012345' });

      await send(user);

      expect(onEnterSpy).toHaveBeenCalledExactlyOnceWith({
        type: 'recover',
        code: 'ABC234',
        name: 'Mint',
        pin: '012345',
      });
    });
  });

  describe('the PIN changes without the hook being told', () => {
    it('should send what the form holds when it is submitted', async () => {
      const user = userEvent.setup();
      render(<Form mode={RequestType.Create} onEnter={onEnterSpy} />);
      await fill(user, { name: 'Mint', pin: '012345' });
      // NOTE: Setting the value fires no event, so no state could have followed it.
      field('pin').value = '999999';

      await send(user);

      expect(onEnterSpy).toHaveBeenCalledExactlyOnceWith({
        type: 'create',
        name: 'Mint',
        avatar: 0,
        pin: '999999',
      });
    });
  });

  describe('the mode changes', () => {
    it('should keep the name, the code and the avatar', async () => {
      const user = userEvent.setup();
      const { rerender } = render(
        <Form mode={RequestType.Join} onEnter={onEnterSpy} />,
      );
      await fill(user, { name: 'Mint', code: 'ABC234' });
      await user.click(screen.getByRole('button', { name: 'avatar' }));

      rerender(<Form mode={RequestType.Recover} onEnter={onEnterSpy} />);

      expect(field('name').value).toBe('Mint');
      expect(field('code').value).toBe('ABC234');
      expect(avatar()).toBe('2');
    });
  });

  describe('request is sent', () => {
    it('should keep what was typed, in case it is refused', async () => {
      const user = userEvent.setup();
      render(<Form mode={RequestType.Join} onEnter={onEnterSpy} />);
      await fill(user, { name: 'Mint', code: 'ABC234', pin: '012345' });

      await send(user);

      expect(field('name').value).toBe('Mint');
      expect(field('code').value).toBe('ABC234');
      expect(field('pin').value).toBe('012345');
    });
  });
});

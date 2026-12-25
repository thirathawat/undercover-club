import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import type { ButtonProps } from 'common/components/Button/types';
import { SecretKind } from 'modules/connection/constants';
import type { SecretCardProps } from './types';
import styles from './styles.module.css';

describe('<SecretCard />', async () => {
  const MOCK_WORD: SecretCardProps['secret'] = {
    kind: SecretKind.Word,
    word: 'ชานม',
  };
  const MOCK_WHITE_GUY: SecretCardProps['secret'] = {
    kind: SecretKind.WhiteGuy,
  };

  const toggleSpy = vi.fn();
  const useRevealSpy = vi
    .fn()
    .mockReturnValue({ isRevealed: false, toggle: toggleSpy });
  vi.doMock('./hooks/useReveal', () => ({ default: useRevealSpy }));
  const ButtonSpy = vi.fn((props: ButtonProps) => <>{props.children}</>);
  vi.doMock('common/components/Button', () => ({ default: ButtonSpy }));

  const { default: SecretCard } = await import('.');

  describe('normal behavior', () => {
    describe('display', () => {
      it('should keep the word off the page', () => {
        render(<SecretCard secret={MOCK_WORD} isNeutral={false} />);

        expect(
          screen.getByRole('region', { name: 'คำลับส่วนตัว' }).textContent,
        ).toBe('คำลับของคุณ••••••ดูคำลับ');
        expect(screen.getByText('••••••').dataset.concealed).toBe('true');
        expect(useRevealSpy).toHaveBeenCalledExactlyOnceWith();
      });

      it('should look the same for a White Guy and a word', () => {
        const word = render(<SecretCard secret={MOCK_WORD} isNeutral />);
        const whiteGuy = render(
          <SecretCard secret={MOCK_WHITE_GUY} isNeutral />,
        );

        expect(whiteGuy.container.innerHTML).toBe(word.container.innerHTML);
        expect(whiteGuy.container.textContent).toBe('ข้อมูลลับของคุณ••••••ดูข้อมูลลับ');
      });

      it('should offer a button that calls toggle()', () => {
        render(<SecretCard secret={MOCK_WORD} isNeutral={false} />);

        expect(ButtonSpy).toHaveBeenCalledExactlyOnceWith(
          {
            className: styles.toggle,
            variant: 'secondary',
            onClick: toggleSpy,
            children: expect.anything() as unknown,
          },
          undefined,
        );
      });
    });
  });

  describe('secret is revealed', () => {
    describe.each<[string, string, SecretCardProps]>([
      ['word', 'คำลับของคุณชานมซ่อนคำ', { secret: MOCK_WORD, isNeutral: false }],
      [
        'White Guy',
        'ข้อมูลลับของคุณคุณคือ White Guyซ่อนข้อมูลลับ',
        { secret: MOCK_WHITE_GUY, isNeutral: true },
      ],
    ])('for a %s', (_case, text, props) => {
      describe('display', () => {
        it(`should show "${text}"`, () => {
          useRevealSpy.mockReturnValueOnce({
            isRevealed: true,
            toggle: toggleSpy,
          });

          render(<SecretCard {...props} />);

          expect(screen.getByRole('region').textContent).toBe(text);
          expect(document.querySelector('strong')?.dataset.concealed).toBe(
            'false',
          );
        });
      });
    });
  });
});

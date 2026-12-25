import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { BannerTone } from './constants';
import styles from './styles.module.css';

describe('<Banner />', async () => {
  const { default: Banner } = await import('.');

  describe('normal behavior', () => {
    describe('display', () => {
      it('should pass the class name and native props to the message', () => {
        render(
          <Banner className="extra" tone={BannerTone.Notice} tabIndex={-1}>
            ข้อความ
          </Banner>,
        );

        const banner = screen.getByRole('status');
        expect(banner.textContent).toBe('ข้อความ');
        expect(banner.classList).toContain('extra');
        expect(banner.getAttribute('tabindex')).toBe('-1');
      });
    });
  });

  describe.each`
    tone                 | role
    ${BannerTone.Error}  | ${'alert'}
    ${BannerTone.Notice} | ${'status'}
  `('tone = $tone', ({ tone, role }) => {
    describe('display', () => {
      it('should announce the message with the role and look of the tone', () => {
        render(<Banner tone={tone}>ข้อความ</Banner>);

        const banner = screen.getByRole(role);
        expect(banner.textContent).toBe('ข้อความ');
        expect(banner.classList).toContain(styles[tone]);
      });
    });
  });
});

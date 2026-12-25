import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { AvatarSize } from './constants';
import styles from './styles.module.css';

describe('<Avatar />', async () => {
  const { default: Avatar } = await import('.');

  describe('normal behavior', () => {
    describe('display', () => {
      it('should hide the picture from assistive technology', () => {
        const { container } = render(<Avatar index={0} />);

        expect(container.querySelector('span')?.ariaHidden).toBe('true');
      });

      it('should keep the medium size', () => {
        const { container } = render(<Avatar index={0} />);

        expect(container.querySelector('span')?.classList).not.toContain(
          styles.large,
        );
      });

      it('should pass the class name and native props to the span', () => {
        render(<Avatar className="extra" index={0} title="ตัวแทน" />);

        expect(screen.getByTitle('ตัวแทน').classList).toContain('extra');
        expect(screen.getByTitle('ตัวแทน').classList).toContain(styles.avatar);
      });
    });
  });

  describe.each`
    index | picture
    ${0}  | ${'🦊'}
    ${1}  | ${'🐸'}
    ${11} | ${'🐵'}
  `('avatar number = $index', ({ index, picture }) => {
    describe('display', () => {
      it('should show the picture of the number', () => {
        const { container } = render(<Avatar index={index} />);

        expect(container.textContent).toBe(picture);
      });
    });
  });

  describe('size is large', () => {
    describe('display', () => {
      it('should use the large size', () => {
        const { container } = render(
          <Avatar index={0} size={AvatarSize.Large} />,
        );

        expect(container.querySelector('span')?.classList).toContain(
          styles.large,
        );
      });
    });
  });
});

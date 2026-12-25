import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import SettingRow from '.';

describe('<SettingRow />', () => {
  describe('normal behavior', () => {
    describe('display', () => {
      it('should show the label and description before the control', () => {
        const { container } = render(
          <SettingRow label="Undercover" description="ได้คำต่างจากพลเมือง">
            <span>control</span>
          </SettingRow>,
        );

        expect(screen.getByText('Undercover').tagName).toBe('STRONG');
        expect(container.textContent).toBe('Undercoverได้คำต่างจากพลเมืองcontrol');
      });
    });
  });
});

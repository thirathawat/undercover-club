import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import GuessOutcome from '.';

describe('<GuessOutcome />', () => {
  describe('normal behavior', () => {
    describe('display', () => {
      it('should confirm a right guess', () => {
        render(
          <GuessOutcome label="ทายว่า" guess={{ text: 'ชา', correct: true }} />,
        );

        expect(screen.getByText('ทายว่า “ชา” — ถูกต้อง')).toBeInstanceOf(
          HTMLElement,
        );
      });
    });
  });

  describe('guess is wrong', () => {
    describe('display', () => {
      it('should say that it is wrong', () => {
        render(
          <GuessOutcome label="ทายว่า" guess={{ text: 'ชา', correct: false }} />,
        );

        expect(screen.getByText('ทายว่า “ชา” — ไม่ถูกต้อง')).toBeInstanceOf(
          HTMLElement,
        );
      });
    });
  });
});

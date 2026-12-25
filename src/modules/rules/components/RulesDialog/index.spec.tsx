import { act, render, screen } from '@testing-library/react';
import type { ReactNode } from 'react';
import { describe, expect, it, vi } from 'vitest';
import type { ButtonProps } from 'common/components/Button/types';
import type { ModalProps } from 'common/components/Modal/types';
import type { RuleSectionProps } from './components/RuleSection/types';
import styles from './styles.module.css';

describe('<RulesDialog />', async () => {
  // NOTE: The click handler takes no event here, so a spec can call it bare.
  type ButtonSpyProps = Omit<ButtonProps, 'onClick'> & { onClick?: () => void };

  const MOCK_SECTIONS = [
    {
      title: 'ชวนเพื่อนให้ครบจำนวน',
      paragraphs: [
        'สร้างห้องแล้วแชร์ลิงก์ ไม่ต้องสมัครบัญชี เล่นแบบปกติเริ่มที่ 3 คน และต้องเพิ่มผู้เล่นเมื่อเปิด White Guy',
      ],
    },
    {
      title: 'แต่ละคนดูข้อมูลลับของตัวเอง',
      paragraphs: [
        'พลเมืองได้คำเดียวกัน Undercover ได้คำคล้ายกัน ส่วน White Guy ไม่มีคำลับ ทุกคนเห็นเฉพาะข้อมูลของตัวเองและไม่รู้ฝ่ายคนอื่น',
      ],
    },
    {
      title: 'ผลัดกันพิมพ์คำใบ้',
      paragraphs: [
        'ใบ้หนึ่งคำหรือหนึ่งประโยค โดยไม่บอกคำลับตรง ๆ รอบแรก White Guy จะไม่ได้เริ่มใบ้ คำใบ้ทุกครั้งเก็บไว้ในสมุด ย้อนดูได้ทุกเกมในห้องเดิม',
      ],
    },
    {
      title: 'คุยกันต่อหน้า แล้วโหวตคนที่น่าสงสัย',
      paragraphs: [
        'ห้ามโหวตตัวเองและแก้โหวต คะแนนเปิดเมื่อโหวตครบ ถ้าเสมอให้โหวตใหม่เฉพาะคนที่คะแนนสูงสุด',
      ],
    },
    {
      title: 'ฝ่ายไหนจะชนะ?',
      paragraphs: [
        'พลเมืองชนะเมื่อจับ Undercover และ White Guy ได้ครบ',
        'ฝ่ายแฝงตัวชนะเมื่อจำนวน Undercover และ White Guy ที่เหลือรวมกันเท่ากับหรือมากกว่าพลเมือง',
        'ถ้า White Guy ถูกโหวตออก จะได้ทายคำของพลเมืองหนึ่งครั้ง หากทายถูก White Guy ชนะคนเดียว',
      ],
    },
  ];

  const closeRulesDialogSpy = vi.fn();
  const ModalSpy = vi.fn<(props: ModalProps) => ReactNode>(({ children }) => (
    <>{children}</>
  ));
  const ButtonSpy = vi.fn<(props: ButtonSpyProps) => ReactNode>(
    ({ children }) => <>{children}</>,
  );
  const RuleSectionSpy = vi.fn<(props: RuleSectionProps) => ReactNode>(
    () => null,
  );

  vi.doMock('modules/rules/hooks/useRulesDialog', () => ({
    default: () => ({ closeRulesDialog: closeRulesDialogSpy }),
  }));
  vi.doMock('common/components/Modal', () => ({ default: ModalSpy }));
  vi.doMock('common/components/Button', () => ({ default: ButtonSpy }));
  vi.doMock('./components/RuleSection', () => ({
    default: RuleSectionSpy,
  }));

  const { default: RulesDialog } = await import('.');

  describe('normal behavior', () => {
    describe('display', () => {
      it('should show the rules in a titled modal that closes them', () => {
        render(<RulesDialog />);

        expect(ModalSpy).toHaveBeenCalledExactlyOnceWith(
          {
            title: 'รู้กติกา ก่อนจับพิรุธ',
            onClose: closeRulesDialogSpy,
            children: expect.anything(),
          },
          undefined,
        );
        expect(ButtonSpy).toHaveBeenCalledExactlyOnceWith(
          {
            className: styles.close,
            onClick: closeRulesDialogSpy,
            children: 'ปิดกติกา',
          },
          undefined,
        );
      });

      it('should list the rules in the order a game is played', () => {
        render(<RulesDialog />);

        expect(RuleSectionSpy).toHaveBeenCalledTimes(5);
        for (const [index, section] of MOCK_SECTIONS.entries()) {
          expect(RuleSectionSpy).toHaveBeenNthCalledWith(
            index + 1,
            section,
            undefined,
          );
        }
      });

      it('should explain how to get back into a game', () => {
        render(<RulesDialog />);

        expect(
          screen.getByText(
            'หลุดแล้วกลับอัตโนมัติจากแท็บเดิม หรือใช้รหัสห้อง ชื่อเดิม และ PIN เพื่อกลับจากแท็บใหม่หรือเครื่องอื่นได้ ตราบใดที่ห้องยังอยู่ หากกดออกหรือถูกนำออกจะกลับเข้าผู้เล่นเดิมไม่ได้ เจ้าของห้องข้ามตาคนที่หลุดได้ และสิทธิ์เจ้าของห้องย้ายให้คนออนไลน์เมื่อเจ้าของเดิมหลุด',
          ),
        ).toBeInstanceOf(HTMLParagraphElement);
      });
    });

    describe('event', () => {
      it('should close the rules when the close button calls onClick()', () => {
        render(<RulesDialog />);
        expect(closeRulesDialogSpy).not.toHaveBeenCalled();

        act(() => {
          ButtonSpy.mock.lastCall?.[0].onClick?.();
        });

        expect(closeRulesDialogSpy).toHaveBeenCalledExactlyOnceWith();
      });
    });
  });
});

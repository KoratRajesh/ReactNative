import { UgcMeme } from '@types';
export type FooterType = 'schmoozedYou_compliment' | 'pendingMatch_compliment';
export type Props = {
  footerType: FooterType;
  currentIndex: number;
  meme?: UgcMeme;
};
export type IComplimentFooter = {
  onPressCompliment: () => void;
};

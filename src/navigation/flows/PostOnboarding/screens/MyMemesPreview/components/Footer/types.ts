import { UgcMeme } from '@types';

export type Props = {
  footerType: 'compliment';
  currentIndex: number;
  meme?: UgcMeme;
};
export type IComplimentFooter = {
  onPressCompliment: () => void;
};

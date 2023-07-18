import { UgcMeme } from '@types';

export type Props = {
  index: number;
  onPressRejected: (item: UgcMeme) => void;
  item: UgcMeme;
};

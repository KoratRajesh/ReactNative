import { UgcMeme } from '@types';

export type Props = {
  onPressRejected: (item: UgcMeme) => void;
  item: UgcMeme;
  pressDisabled?: boolean;
};

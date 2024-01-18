import { UgcMeme } from '@types';

export type Props = {
  item: UgcMeme;
  index: number;
  disablePress?: boolean;
  onPress?: (item: UgcMeme, index: number) => void;
};

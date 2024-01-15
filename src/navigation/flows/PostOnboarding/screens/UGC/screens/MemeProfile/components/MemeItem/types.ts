import { UgcMeme } from '@types';

export type Props = {
  item: UgcMeme;
  disablePress?: boolean;
  onPress?: (item: UgcMeme) => void;
};

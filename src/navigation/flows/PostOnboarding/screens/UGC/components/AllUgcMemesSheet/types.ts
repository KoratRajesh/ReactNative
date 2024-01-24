import { UgcMeme } from '@types';

export type Props = {
  title: string;
  onPressItem?: (item: UgcMeme, index: number) => void;
};

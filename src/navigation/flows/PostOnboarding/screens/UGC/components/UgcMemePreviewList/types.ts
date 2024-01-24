import { UgcMeme } from '@types';
import { NativeScrollEvent, NativeSyntheticEvent } from 'react-native';

export type Props = {
  ugcMemes: UgcMeme[];
  currentIndex: number;
  onScroll?:
    | ((event: NativeSyntheticEvent<NativeScrollEvent>) => void)
    | undefined;
  handleLoadMore?: () => void;
};

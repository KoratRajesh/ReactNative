import { MatchUgcMemes } from '@api/v3/matches/types';
import { NewUgcMeme } from '@types';
import { NativeScrollEvent, NativeSyntheticEvent } from 'react-native';

export type Props = {
  ugcMemes: NewUgcMeme[] | MatchUgcMemes[];
  currentIndex: number;
  onScroll?:
    | ((event: NativeSyntheticEvent<NativeScrollEvent>) => void)
    | undefined;
  handleLoadMore?: () => void;
};

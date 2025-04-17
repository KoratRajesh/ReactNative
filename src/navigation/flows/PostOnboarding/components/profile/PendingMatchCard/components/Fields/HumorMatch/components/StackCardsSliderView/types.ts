import { IPov } from '@api/v3/matches/types';
export type Props = {
  variant: 'blue' | 'green'; // decides whether to show blue or green variant
  povDetails: IPov[]; // pov details of the match compatibility
  version: number; // version of the card enum is 0,2
  onPress: (index: number) => void;
  isPovCardVisible: boolean;
  isCardLongPressed: boolean;
  setCurrentInsight: React.Dispatch<React.SetStateAction<number>>;
};

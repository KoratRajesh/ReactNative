import { IPov } from '@api/v3/matches/types';

export type Props = {
  variant: 'blue' | 'green';
  showModal: () => void;
  onPressPrev: () => void;
  onPressNext: () => void;
  matchProfilePhoto: string;
  oldFlow: boolean;
  povItem: IPov;
  shouldPlayVideo: boolean;
};

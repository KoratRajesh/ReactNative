import { Interest } from '@types';

export type Props = {
  selfProfilePhoto: string;
  onPressCompliment: () => void;
  commonItems: {
    artists: Interest[];
    watchlist: Interest[];
  };
};

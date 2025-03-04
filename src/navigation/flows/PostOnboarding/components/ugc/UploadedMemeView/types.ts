import { MatchUgcMemes } from '@api/v3/matches/types';

export interface Props {
  data: MatchUgcMemes[];
}

export type CrossButtonProps = {
  onPress: () => void;
};

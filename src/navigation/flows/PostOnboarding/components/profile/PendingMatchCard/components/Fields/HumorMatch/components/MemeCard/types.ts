import { IPovMeta } from '@api/v3/matches/types';

export type Props = {
  prompt: string;
  contentUrl: string;
  variant: 'blue' | 'green';
  showModal: () => void;
  onPressPrev: () => void;
  onPressNext: () => void;
  meta: IPovMeta;
  matchProfilePhoto: string;
  cardType:
    | 'meme(old)'
    | 'compatible_tags'
    | 'common_insights'
    | 'schmooze_predicts';
  oldFlow: boolean;
};

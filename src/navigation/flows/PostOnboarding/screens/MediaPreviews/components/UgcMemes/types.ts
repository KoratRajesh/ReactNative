import { MatchUgcMemes } from '@api/v3/matches/types';

export type Props = {
  otherUserId: number;
  memes?: MatchUgcMemes[];
  index: number;
  onTapClose: () => void;
  showCompliment: boolean;
  onTapCompliment: (index: number) => void;
  showSendMessage?: boolean;
  onTapSendReply?: (index: number) => void;
};

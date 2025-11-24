import { OtherUserMedia } from '@api/v3/matches/types';

export type Props = {
  photos?: OtherUserMedia[];
  index: number;
  onTapClose: () => void;
  showCompliment: boolean;
  onTapCompliment: (index: number) => void;
  showSendMessage?: boolean;
  onTapSendReply?: (index: number) => void;
};

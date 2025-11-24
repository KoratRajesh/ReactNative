import { RegisteredArtist } from '@types';

export type Props = {
  playlist?: RegisteredArtist[];
  index: number;
  onTapClose: () => void;
  showCompliment: boolean;
  onTapCompliment: (index: number) => void;
  showSendMessage?: boolean;
  onTapSendReply?: (index: number) => void;
};

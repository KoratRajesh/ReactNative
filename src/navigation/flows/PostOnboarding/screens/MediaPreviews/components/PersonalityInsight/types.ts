import { MemeInsight } from '@api/v2/meme-insights/types';

export type Props = {
  insights?: MemeInsight[];
  index: number;
  onTapClose: () => void;
  showCompliment: boolean;
  onTapCompliment: (index: number) => void;
  showSendMessage?: boolean;
  onTapSendReply?: (index: number) => void;
};

export type CardProps = {
  insight: MemeInsight;
};

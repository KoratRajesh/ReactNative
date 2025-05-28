import { MemeInsight } from '@api/v2/meme-insights/types';

export interface Props {
  onTapOpenInsightHome: () => void;
}

export interface LatestInsightAddToProfileProps {
  insight: MemeInsight;
}

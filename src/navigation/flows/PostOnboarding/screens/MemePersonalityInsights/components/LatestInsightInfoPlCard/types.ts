import { MemeInsight } from '@api/v2/meme-insights/types';

export interface Props {
  onTapOpenInsightHome: () => void;
  onTapViewPersonality: () => void;
  onTapAddToProfile: () => void;
  onTapShareInsight: () => void;
}

export interface LatestInsightAddToProfileProps {
  insight: MemeInsight;
  onTapViewPersonality: () => void;
  onTapAddToProfile: () => void;
  onTapShareInsight: () => void;
}

import { MemeInsight } from '@api/v2/meme-insights/types';

export interface Props {
  onTapShareButton?: (insight: MemeInsight) => void;
  showAnimation?: boolean;
  forShareInsightUI?: boolean;
  // isForAddProfile?: boolean;
  insight: MemeInsight;
  onTapRemove?: () => void;
}

export interface TooltipProps {
  top: number;
}

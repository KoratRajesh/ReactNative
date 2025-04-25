import { MemeInsight } from '@api/v2/meme-insights/types';

export interface Props {
  onTapShareButton?: (insight: MemeInsight) => void;
  showAnimation?: boolean;
  forShareInsightUI?: boolean;
  insight: MemeInsight;
  onTapRemove?: () => void;
  onTapAddMore?: () => void;
  showInfoIcon?: boolean;
}

export interface TooltipProps {
  top: number;
}

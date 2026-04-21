import { MemeInsight } from '@api/v2/meme-insights/types';

export interface Props {
  onTapShareButton?: (insight: MemeInsight) => void;
  showAnimation?: boolean;
  forShareInsightUI?: boolean;
  insight: MemeInsight;
  onThatsMeSuccess?: () => void;
  onTapRemove?: () => void;
  onTapAddMore?: () => void;
  showInfoIcon?: boolean;
  eventProperties?: Record<string, unknown>;
}

export interface TooltipProps {
  top: number;
}

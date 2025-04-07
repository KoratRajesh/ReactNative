import { MemeInsightData } from '@hooks';

export interface Props {
  onTapShareButton?: (insight: MemeInsightData) => void;
  showAnimation?: boolean;
  forShareInsightUI?: boolean;
  isForAddProfile?: boolean;
  insight: MemeInsightData;
}

export interface TooltipProps {
  top: number;
}

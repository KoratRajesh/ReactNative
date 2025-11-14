import { MemeInsight } from '@api/v2/meme-insights/types';
import { JSX } from 'react';

export interface Props {
  data: MemeInsight[];
  matchType?: 'pending' | 'schmooze';
  variant: 'blue' | 'green';
  likeSectionButton?: (id: number) => JSX.Element;
  onTapPreview?: (index: number) => void;
  isPokeProfile?: boolean;
  showReplyButton?: boolean;
}

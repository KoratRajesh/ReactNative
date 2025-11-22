import type { WatchlistItem } from '@types';
import { JSX } from 'react';

export interface Props {
  data: Pick<WatchlistItem, 'externalId' | 'name' | 'thumbnailUrl'>[];
  matchType?: 'pending' | 'schmooze';
  ownerName: string;
  variant: 'blue' | 'green';
  showEmptyState?: boolean;
  onAddItem?: () => void;
  likeSectionButton?: JSX.Element;
  onTapPreview?: (index: number) => void;
  isPokeProfile?: boolean;
  showReplyButton?: boolean;
}

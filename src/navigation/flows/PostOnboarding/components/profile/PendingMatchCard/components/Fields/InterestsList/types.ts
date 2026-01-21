import { UserInterest } from '@types';
import { JSX } from 'react';

export type Props = {
  interests: UserInterest[];
  variant: 'blue' | 'green';
  showReplyButton?: boolean;
  likeSectionButton?: JSX.Element;
  matchType?: 'pending' | 'schmooze';
  isPokeProfile?: boolean;
  showEmptyState?: boolean;
  onAddItem?: () => void;
};

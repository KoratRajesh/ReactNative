import { JSX } from 'react';

export interface Props {
  prompt: string;
  answer: string;
  variant: 'blue' | 'green';
  index: number;
  matchType?: 'pending' | 'schmooze';
  matchUserPic?: string;
  showPromtNudge?: boolean;
  nudgeMessage?: string;
  nudgeHighlightedWords?: string[];
  likeSectionButton?: JSX.Element;
  isPokeProfile?: boolean;
  showReplyButton?: boolean;
}

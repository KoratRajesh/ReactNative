import type { Artist } from '@types';

export interface Props {
  data: Artist[];
  ownerName: string;
  variant: 'blue' | 'green';
  matchType?: 'pending' | 'schmooze';
  showEmptyState?: boolean;
  onAddItem?: () => void;
  likeSectionButton?: JSX.Element;
  onTapPreview?: (index: number) => void;
  isPokeProfile?: boolean;
}

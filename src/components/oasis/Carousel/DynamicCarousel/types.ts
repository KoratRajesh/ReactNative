import { IPov } from '@api/v3/matches/types';

export interface Props {
  paginationEnabled?: boolean;
  imageHeight: number;
  imageWidth: number;
  loop?: boolean;
  data: IPov[];
  variant?: 'shadow' | 'normal';
  renderItem: ({ item, index }) => JSX.Element;
  onScrollStart?: () => void;
  onSnapToItem?: (index: number) => void;
}

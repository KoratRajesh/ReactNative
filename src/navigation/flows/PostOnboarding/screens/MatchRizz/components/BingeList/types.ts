import { RegisteredWatchlistItem } from '@types';
import { BaseSectionProps } from '../../types';

export type Props = BaseSectionProps & {
  bingeList: RegisteredWatchlistItem[];
};

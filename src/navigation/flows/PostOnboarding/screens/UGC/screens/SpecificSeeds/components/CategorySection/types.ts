import { CategorySeed } from '@api/v3/ugc/types';
export type SearchType = 'backend' | 'sports' | 'movies' | 'artist';
export type Props = {
  category: CategorySeed;
};

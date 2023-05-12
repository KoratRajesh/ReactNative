import type { MemeSeedsCollectionItem } from '@hooks';

import type { Seed } from '../types';

export interface Props {
  memeSeedCollections: MemeSeedsCollectionItem[];
  selectedSeedsMap: Map<number, Seed>;
  onSeedToggle: (seed: Seed) => void;
}

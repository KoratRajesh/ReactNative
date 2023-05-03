import type { Seed } from '../../types';

export interface Props {
  title: string;
  seedList: Seed[];
  selectedSeedsMap: Map<number, Seed>;
  onToggle: (seed: Seed) => void;
}

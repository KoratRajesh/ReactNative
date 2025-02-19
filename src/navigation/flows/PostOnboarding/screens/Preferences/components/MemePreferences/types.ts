import { SeedData } from '@api/v3/tags/types';

export interface Props {
  goToMatchPreferences: () => void;
  vibeSeed?: string;
  removedSeed?: () => void;
  vibeSeedsSectionRef: React.RefObject<SeedRef>;
}

export type SeedRef = {
  getSelectedSeeds: () => number[];
};

export type SeedMap = Map<number, SeedData>;

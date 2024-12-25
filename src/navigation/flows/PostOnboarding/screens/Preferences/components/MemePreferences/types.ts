import { MemeSeed } from '@types';

export interface Props {
  goToMatchPreferences: () => void;
  vibeSeed?: string;
  removedSeed?: () => void;
  vibeSeedsSectionRef: React.RefObject<SeedRef>;
}

export type SeedRef = {
  getSelectedSeeds: () => Map<number, MemeSeed>;
};

export type SeedMap = Map<number, MemeSeed>;

import { MemeSeed } from '@types';
import { PreferenceTypes } from '../../types';

export interface Props {
  handlePreferencesChange: (preference: PreferenceTypes) => void;
  vibeSeed?: string;
  removedSeed?: () => void;
  vibeSeedsSectionRef: React.RefObject<SeedRef>;
}

export type SeedRef = {
  getSelectedSeeds: () => Map<number, MemeSeed>;
};

export type SeedMap = Map<number, MemeSeed>;

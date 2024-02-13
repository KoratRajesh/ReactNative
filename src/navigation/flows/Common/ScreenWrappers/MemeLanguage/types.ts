import { MemeSeed } from '@types';

export type Props = {
  onMutateSuccess: () => void;
};

export interface SectionRef {
  getSelectedSeeds: () => MemeSeed[];
}

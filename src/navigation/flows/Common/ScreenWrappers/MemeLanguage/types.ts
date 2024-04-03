import { MemeSeed } from '@types';

export type Props = {
  onMutateSuccess: () => void;
  flow: 'underage' | 'onboarding';
};

export interface SectionRef {
  getSelectedSeeds: () => MemeSeed[];
}

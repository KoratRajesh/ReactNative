import { SeedData } from '@api/v3/tags/types';

export type Props = {
  onMutateSuccess: () => void;
  flow: 'underage' | 'onboarding';
};

export interface SectionRef {
  getSelectedSeeds: () => SeedData[];
}

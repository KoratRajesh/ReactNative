import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import type { OnboardingFlowStackParamList } from '../../types';
import type { MemeSeed } from '@types';

export type Props = NativeStackScreenProps<
  OnboardingFlowStackParamList,
  'MemeLanguage'
>;

export interface SectionRef {
  getSelectedSeeds: () => MemeSeed[];
}

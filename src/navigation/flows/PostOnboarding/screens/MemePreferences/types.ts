import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import type { PostOnboardingFlowStackParamList } from '../../types';
import { MemeSeed } from '@types';

export type Props = NativeStackScreenProps<
  PostOnboardingFlowStackParamList,
  'MemePreferences'
>;

export type SeedRef = {
  getSelectedSeeds: () => Map<number, MemeSeed>;
};

export type SeedMap = Map<number, MemeSeed>;

export type MemePreferenceRoute = Props['route'];

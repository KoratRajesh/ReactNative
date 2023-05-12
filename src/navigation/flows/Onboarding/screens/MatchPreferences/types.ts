import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import type { OnboardingFlowStackParamList } from '../../types';

export type Props = NativeStackScreenProps<
  OnboardingFlowStackParamList,
  'MatchPreferences'
>;

export type AgeProp = [
  number, // initialMaxAge:
  number //initialMinAge:
];

import { NativeStackScreenProps } from '@react-navigation/native-stack';

import { OnboardingScreenStackParamList } from '@navigation';
import { OnboardingScreenRoutes } from '@routes';

export type Props = NativeStackScreenProps<
  OnboardingScreenStackParamList,
  OnboardingScreenRoutes.Guidelines
>;

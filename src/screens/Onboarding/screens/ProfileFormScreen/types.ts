import { NativeStackNavigationProp } from '@react-navigation/native-stack';

import { OnboardingScreenStackParamList } from '@navigation';
import { OnboardingScreenRoutes } from '@routes';

export type ProfileFormScreenNavigationProp = NativeStackNavigationProp<
  OnboardingScreenStackParamList,
  OnboardingScreenRoutes.ProfileForm
>;

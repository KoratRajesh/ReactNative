import { NavigatorScreenParams } from '@react-navigation/native';

import { OnboardingScreenStackParamList } from '@screens';

export type RootStackParamList = {
  FUE: undefined;
  Login: undefined;
  Onboarding: NavigatorScreenParams<OnboardingScreenStackParamList>;
};

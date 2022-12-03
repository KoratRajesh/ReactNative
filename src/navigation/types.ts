import { NavigatorScreenParams } from '@react-navigation/native';

import { ScreenRoutes } from '@routes';
import { OnboardingScreenStackParamList } from '@screens';

export type RootStackParamList = {
  [ScreenRoutes.FUE]: undefined;
  [ScreenRoutes.Login]: undefined;
  [ScreenRoutes.Onboarding]: NavigatorScreenParams<OnboardingScreenStackParamList>;
};

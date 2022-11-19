import { NavigatorScreenParams } from '@react-navigation/native';
import { OnboardingScreenRoutes, ScreenRoutes } from '@routes';

export type RootStackParamList = {
  [ScreenRoutes.FUE]: undefined;
  [ScreenRoutes.Login]: undefined;
  [ScreenRoutes.Onboarding]: NavigatorScreenParams<OnboardingScreenStackParamList>;
};

export type OnboardingScreenStackParamList = {
  [OnboardingScreenRoutes.ProfileForm]: undefined;
  [OnboardingScreenRoutes.Guidelines]: { hasInvalidProfilePic?: boolean };
};

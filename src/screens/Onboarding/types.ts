import { OnboardingScreenRoutes } from './routes';
import { UserDetailsFormFieldAttributes } from './screens';

export type OnboardingScreenStackParamList = {
  [OnboardingScreenRoutes.ProfileForm]: {
    formFields: UserDetailsFormFieldAttributes[];
  };
  [OnboardingScreenRoutes.MatchPreferences]: undefined;
};

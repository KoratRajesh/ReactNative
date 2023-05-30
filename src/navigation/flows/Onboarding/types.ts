import type { UserDetailsFormFieldAttributes } from './screens';

export interface Props {
  onComplete: () => void;
}

export const OnboardingFlowRoutes = [
  'MatchPreferences',
  'MatchPreferencesInit',
  'MemeLanguage',
  'MemePreferenceResults',
  'MemeVibe',
  'OnboardingInit',
  'Permissions',
  'ProfileForm',
] as const;
export type OnboardingFlowRoute = typeof OnboardingFlowRoutes[number];

export type OnboardingFlowStackParamList = {
  MatchPreferences: undefined;
  MatchPreferencesInit: undefined;
  MemeLanguage: undefined;
  MemePreferenceResults: undefined;
  MemeVibe: undefined;
  Permissions: undefined;
  ProfileForm: { formFields: UserDetailsFormFieldAttributes[] };
  OnboardingInit: undefined;
};

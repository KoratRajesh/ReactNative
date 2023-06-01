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
  'NameGenderForm',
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
  NameGenderForm: { formFields: UserDetailsFormFieldAttributes[] };
  OnboardingInit: undefined;
  Permissions: undefined;
  ProfileForm: { formFields: UserDetailsFormFieldAttributes[] };
};

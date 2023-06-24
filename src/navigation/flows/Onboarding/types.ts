import type { UserDetailsFormFieldAttributes } from './screens';

export interface Props {
  onComplete: () => void;
}

export const OnboardingFlowRoutes = [
  'AgeForm',
  'MatchPreferences',
  'MatchPreferencesInit',
  'MemeLanguage',
  'MemePreferenceResults',
  'MemeVibe',
  'NameGenderForm',
  'OnboardingInit',
  'Permissions',
  'PhotoUpload',
  'Profession',
  'ProfileForm',
  'ProfilePicForm',
  'Schmoozer',
] as const;
export type OnboardingFlowRoute = typeof OnboardingFlowRoutes[number];

export type OnboardingFlowStackParamList = {
  AgeForm: undefined;
  MatchPreferences: undefined;
  MatchPreferencesInit: undefined;
  MemeLanguage: undefined;
  MemePreferenceResults: undefined;
  MemeVibe: undefined;
  NameGenderForm: undefined;
  OnboardingInit: undefined;
  PhotoUpload: undefined;
  Permissions: undefined;
  Profession: undefined;
  ProfileForm: { formFields: UserDetailsFormFieldAttributes[] };
  ProfilePicForm: undefined;
  Schmoozer: { profilePic: string };
};

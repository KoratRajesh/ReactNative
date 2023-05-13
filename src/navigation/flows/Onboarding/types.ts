import type { UserDetailsFormFieldAttributes } from './screens';

export interface Props {
  onComplete: () => void;
}

export const OnboardingFlowRoutes = [
  'MatchPreferences',
  'MemeVibe',
  'Permissions',
  'ProfileForm',
] as const;
export type OnboardingFlowRoute = typeof OnboardingFlowRoutes[number];

export type OnboardingFlowStackParamList = {
  MatchPreferences: undefined;
  MemeVibe: undefined;
  Permissions: undefined;
  ProfileForm: { formFields: UserDetailsFormFieldAttributes[] };
};

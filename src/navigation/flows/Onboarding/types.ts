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
  'Schmoozer',
  'RejectedPhotoUpload',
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
  OnboardingLocation: undefined;
  Schmoozer: { profilePic: string };
  LocationBlocker: undefined;
  ArtistPreferences: undefined;
  WatchlistPreferences: undefined;
  RejectedPhotoUpload: {
    profilePic: string;
    canChallenge: boolean;
    rejectedState: string;
    onClickUploadPhoto: () => void;
  };
};

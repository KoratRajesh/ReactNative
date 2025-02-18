export type OnboardStepKey =
  | 'firstName'
  | 'gender'
  | 'dob'
  | 'occupationalStatus'
  | 'photos'
  | 'watchlist'
  | 'artists'
  | 'matchPreferences'
  | 'datingIntentions'
  | 'memeVibe'
  | 'memeLanguage';

export type QueryData = {
  [key in OnboardStepKey]: boolean;
};

import { Artist, Gender, MemeSeed, WatchlistItem } from '@types';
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

export type OnboardingInputData = Nullable<
  Partial<{
    dob: Date;
    firstName: string;
    isNameHidden: boolean;
    gender: Gender;
    matchWithGenders: Gender[];
    matchWithMaxAge: number;
    matchWithMinAge: number;
    memeSeedItems: MemeSeed[];
    occupationalStatus: string;
    school: string;
    work: string;
    datingIntentions: string;
    watchlist?: WatchlistItem[];
    artists?: Artist[];
    // memeCategoryItems: MemeSeed[]; //TODO:
    // memeLanguageItems: MemeSeed[]; //TODO:
  }>
>;

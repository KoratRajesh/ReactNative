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
    firstName: string;
    isNameHidden: boolean;
    gender: Gender;
    dob: Date;
    occupationalStatus: string;
    school: string;
    work: string;
    watchlist?: WatchlistItem[];
    artists?: Artist[];
    matchWithGenders: Gender[];
    matchWithMinAge: number;
    matchWithMaxAge: number;
    datingIntentions: string;
    memeSeedItems: MemeSeed[];
    memeCategoryItems: MemeSeed[];
    memeInterestItems: MemeSeed[];
    memeLanguageItems: MemeSeed[];
  }>
>;

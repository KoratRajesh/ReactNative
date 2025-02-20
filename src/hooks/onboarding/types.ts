import { Gender } from '@types';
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
    watchlist?: {
      entities: {
        externalId: number;
        type: string;
      }[];
      externalSource?: string;
    };
    artists?: {
      externalIds: string[];
      externalSource?: string;
    };
    matchWithGenders: Gender[];
    matchWithMinAge: number;
    matchWithMaxAge: number;
    datingIntentions: string;
    memeVibeIds: number[];
    memeFilterIds: number[];
    memeLanguageIds: number[];
  }>
>;

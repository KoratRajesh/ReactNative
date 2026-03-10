import { EditProfileSectionEnum } from '../../../../types';
import { FieldRef } from '../Fields';
import { RefObject } from 'react';

export type RefMap = {
  Memes: RefObject<FieldRef>;
  Music: RefObject<FieldRef>;
  Photos: RefObject<FieldRef>;
  Prompt: RefObject<FieldRef>;
  School: RefObject<FieldRef>;
  Shows: RefObject<FieldRef>;
  Work: RefObject<FieldRef>;
};

export type Props = {
  routeToProfileVerification: () => void;
  navigateToEditArtistPreferences: () => void;
  navigateToWatchlistPreferences: () => void;
  navigateToCSChatRoom: () => void;
  routeToRejectedPose: () => void;
  openProfileCompleteModal?: boolean;
  scrollTo: EditProfileSectionEnum | undefined;
  navigateToAllInsights: () => void;
  navigateToInsightsMainScreen: () => void;
  navigateToAddYourInterests: (
    source: 'My Profile' | 'Profile Preview'
  ) => void;
  isFromForceVerification?: boolean;
};

export type FieldData = {
  name: string;
  ref: RefObject<FieldRef>;
  yOffset?: number;
};

export type EditCardRef = {
  onAddPhotos: (flow: 'normal' | 'verification') => void;
  onOpenDatingIntention: () => void;
  onAddHometown: () => void;
  onAddPromt: () => void;
  onAddAboutMe: () => void;
  onAddInterest: () => void;
  openReligiousBeliefs: () => void;
};

// export enum AboutMeFields {
//   religiousBelief,
//   height,
//   drinkingHabit,
//   smokingHabit,
//   zodiacSign,
// }

// export enum BasicDetailsFields {
//   pronouns,
//   work,
//   school,
//   hometown,
//   datingIntentions,
// }

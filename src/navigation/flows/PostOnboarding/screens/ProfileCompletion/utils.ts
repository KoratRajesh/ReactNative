import { UserProfile } from '@types';
import { ProfileCompletionFieldType } from '../UserProfile/types';

export const PROFILE_COMPLETION_FIELDS: ProfileCompletionFieldType[] = [
  'photos',
  'pronoun',
  'work',
  'college',
  'hometown',
  'languages',
  'religiousBeliefs',
  'height',
  'drinking',
  'smoking',
  'interests',
  'moviesShows',
  'playlist',
  'bio',
  'prompts',
  'verification',
];

export const isFieldFilled = (
  userData: UserProfile | undefined,
  field: ProfileCompletionFieldType
): boolean => {
  if (!userData) return false;
  switch (field) {
    case 'photos':
      return (userData.userMedia?.length ?? 0) > 5;
    case 'pronoun':
      return (userData.pronouns?.length ?? 0) > 0;
    case 'work':
      return !!userData.work;
    case 'college':
      return !!userData.school;
    case 'hometown':
      return !!userData.hometown;
    case 'languages':
      return (userData.languages?.length ?? 0) > 0;
    case 'religiousBeliefs':
      return !!userData.religiousBelief;
    case 'height':
      return !!userData.height;
    case 'drinking':
      return !!userData.drinkingHabit;
    case 'smoking':
      return !!userData.smokingHabit;
    case 'interests':
      return (userData.interests?.length ?? 0) > 5;
    case 'moviesShows':
      return (userData.watchlist?.length ?? 0) > 3;
    case 'playlist':
      return (userData.artists?.length ?? 0) > 3;
    case 'bio':
      return !!userData.userBio;
    case 'prompts':
      return (userData.bioPromptResponses?.length ?? 0) > 1;
    case 'verification':
      return userData.verificationState === 'VERIFIED';
    default:
      return false;
  }
};

/** Returns the first unfilled field from the ordered list, or undefined if all filled. */
export const getFirstEmptyField = (
  userData: UserProfile | undefined
): ProfileCompletionFieldType | undefined =>
  PROFILE_COMPLETION_FIELDS.find((f) => !isFieldFilled(userData, f));

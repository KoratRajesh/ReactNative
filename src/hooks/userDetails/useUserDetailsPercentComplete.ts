import useUserDetailsQuery from './useUserDetailsQuery';

import { validateNonEmptyUserField } from '@utils';

import { UserProfile } from '@types';

// 'prompt' removed because 'bio' and 'prompt' constitute the same field.
const progressKeys: Array<keyof Omit<UserProfile, 'prompt'>> = [
  'artists',
  'bio',
  'dob',
  'firstName',
  'userMedia',
  'gender',
  'isProfileVerified',
  'pronouns',
  'school',
  'watchlist',
  'work',
];

const useUserDetailsPercentComplete = () => {
  const { data, isPlaceholderData } = useUserDetailsQuery({
    notifyOnChangeProps: ['data'],
  });

  if (!isPlaceholderData && data) {
    let completedCount = 0;
    progressKeys.forEach((key) => {
      const fieldData = data[key];

      if (key == 'isProfileVerified' && fieldData == true) {
        ++completedCount;
        return;
      }
      if (!fieldData || typeof fieldData === 'boolean') {
        return;
      }

      if (validateNonEmptyUserField(fieldData)) {
        ++completedCount;
      }
    });

    return {
      percentComplete: Math.round((completedCount * 100) / progressKeys.length),
    };
  }

  return { percentComplete: 0 };
};

const useUserDetailsPercentCompleteWithoutVerification = () => {
  const { data, isPlaceholderData } = useUserDetailsQuery({
    notifyOnChangeProps: ['data'],
  });

  if (!isPlaceholderData && data) {
    let completedCount = 0;
    progressKeys.forEach((key) => {
      const fieldData = data[key];

      if (key === 'isProfileVerified') {
        ++completedCount;
        return;
      }

      if (!fieldData || typeof fieldData === 'boolean') {
        return;
      }

      if (validateNonEmptyUserField(fieldData)) {
        ++completedCount;
      }
    });

    return {
      percentComplete: Math.round((completedCount * 100) / progressKeys.length),
    };
  }

  return { percentComplete: 0 };
};

export { useUserDetailsPercentCompleteWithoutVerification };

export default useUserDetailsPercentComplete;

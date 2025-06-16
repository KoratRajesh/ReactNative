import useUserDetailsQuery from './useUserDetailsQuery';

import { validateNonEmptyUserField } from '@utils';

import { UserProfile } from '@types';
import { useEffect, useState } from 'react';

// 'prompt' removed because 'bio' and 'prompt' constitute the same field.
const progressKeysWithVerification: Array<keyof Omit<UserProfile, 'prompt'>> = [
  'artists',
  'bio',
  'dob',
  'firstName',
  'userMedia',
  'gender',
  'verificationState',

  'school',
  'watchlist',
  'work',
];

const progressKeys = progressKeysWithVerification.filter(
  (key) => !(key == 'isProfileVerified')
);

const useUserDetailsPercentComplete = () => {
  const [percentComplete, setPercentComplete] = useState(0);
  const { data, isPlaceholderData } = useUserDetailsQuery({
    notifyOnChangeProps: ['data'],
  });

  useEffect(() => {
    if (!isPlaceholderData && data) {
      let completedCount = 0;
      let isOptionalPresent = false;
      progressKeysWithVerification.forEach((key) => {
        const fieldData = data[key];

        // if (key == 'isProfileVerified' && fieldData == true) {
        //   ++completedCount;
        //   return;
        // }
        if (!fieldData || typeof fieldData === 'boolean') {
          return;
        }

        if (key === 'verificationState') {
          if (
            [
              'UNDER_REVIEW',
              'UNDER_REVIEW__POSE_NOT_MATCH',
              'UNDER_REVIEW__FACE_NOT_MATCH',
              'VERIFIED',
            ].includes(fieldData as string)
          ) {
            ++completedCount;
            return;
          } else {
            return;
          }
        }

        if (key == 'work' && validateNonEmptyUserField(fieldData)) {
          isOptionalPresent = true;
        }
        if (key == 'school' && validateNonEmptyUserField(fieldData)) {
          isOptionalPresent = true;
        }

        if (validateNonEmptyUserField(fieldData)) {
          ++completedCount;
        }
      });
      if (isOptionalPresent) {
        if (
          !(
            validateNonEmptyUserField(data['work']) &&
            validateNonEmptyUserField(data['school'])
          )
        ) {
          completedCount = completedCount + 1;
        }
      }
      setPercentComplete(
        Math.round((completedCount * 100) / progressKeysWithVerification.length)
      );
    }
  }, [data, isPlaceholderData]);

  return { percentComplete };
};

const useUserDetailsPercentCompleteWithoutVerification = () => {
  const { data, isPlaceholderData } = useUserDetailsQuery({
    notifyOnChangeProps: ['data'],
  });
  let isOptionalPresent = false;
  if (!isPlaceholderData && data) {
    let completedCount = 0;
    progressKeys.forEach((key) => {
      const fieldData = data[key];

      if (!fieldData || typeof fieldData === 'boolean') {
        return;
      }

      if (key == 'work' && validateNonEmptyUserField(fieldData)) {
        isOptionalPresent = true;
      }
      if (key == 'school' && validateNonEmptyUserField(fieldData)) {
        isOptionalPresent = true;
      }

      if (validateNonEmptyUserField(fieldData)) {
        ++completedCount;
      }
    });
    if (isOptionalPresent) {
      if (
        !(
          validateNonEmptyUserField(data['work']) &&
          validateNonEmptyUserField(data['school'])
        )
      ) {
        completedCount = completedCount + 1;
      }
    }
    return {
      percentComplete: Math.round((completedCount * 100) / progressKeys.length),
    };
  }

  return { percentComplete: 0 };
};

export { useUserDetailsPercentCompleteWithoutVerification };

export default useUserDetailsPercentComplete;

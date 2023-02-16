import type { UserDetailsMutationDataParam } from '@hooks';
import type { Gender } from '@types';
import type { UserDetailsFormFieldType } from '../types';

/**
 * @description
 * Converts the data received from forms into the format compliant with the user details
 * mutation.
 */
const transformFieldData = (inputData: UserDetailsFormFieldType) => {
  const data: UserDetailsMutationDataParam = {};
  if ('NAME' in inputData) {
    data.firstName = inputData['NAME'];
  }

  if ('AGE' in inputData) {
    data.dob = inputData['AGE'];
  }

  if ('GENDER' in inputData) {
    // TODO: Fix after introducing type-safety in Expo constants.
    data.gender = inputData['GENDER'] as Gender;
  }

  if ('PRONOUNS' in inputData) {
    data.pronouns = inputData['PRONOUNS'];
  }

  if ('GALLERY' in inputData) {
    data.gallery = inputData['GALLERY'];
  }

  return data;
};

export default transformFieldData;

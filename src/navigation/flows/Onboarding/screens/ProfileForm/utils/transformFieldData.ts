import { UserDetailsMutationDataParam } from '@hooks';
import { UserDetailsFormFieldType } from '../types';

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
    data.gender = inputData['GENDER'];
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

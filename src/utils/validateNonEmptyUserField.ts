import { UserProfile } from '@types';

const validateNonEmptyUserField = (
  fieldData: UserProfile[keyof UserProfile]
) => {
  console.log('fieldData', fieldData);
  if (fieldData == null || fieldData == undefined) {
    return false;
  }
  if (fieldData instanceof Date) {
    return true;
  }
  if (Array.isArray(fieldData)) {
    return fieldData.length > 0;
  }
  if (typeof fieldData === 'string') {
    return fieldData.length > 0;
  }
  // return (
  //   fieldData !== null &&
  //   fieldData !== undefined &&
  //   (fieldData instanceof Date ||
  //     Array.isArray(fieldData) ||
  //     typeof fieldData === 'string') &&
  //   fieldData.length > 0
  // );
};

export default validateNonEmptyUserField;

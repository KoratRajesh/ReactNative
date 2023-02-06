import { UserProfile } from '@types';

const validateNonEmptyUserField = (
  fieldData: UserProfile[keyof UserProfile]
) => {
  return (
    fieldData !== null &&
    fieldData !== undefined &&
    (fieldData instanceof Date ||
      ((Array.isArray(fieldData) || typeof fieldData === 'string') &&
        fieldData.length > 0))
  );
};

export default validateNonEmptyUserField;

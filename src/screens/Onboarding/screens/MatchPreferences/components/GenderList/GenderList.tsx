import Constants from 'expo-constants';

import { Chip, Stack } from '@components';

import { dimensions } from '@foundation';

import { Props } from './types';

const genders = Constants.expoConfig.extra.userMatchGenders;

const GenderList = ({ value, onToggle }: Props) => {
  const renderedGenders = genders.map((gender) => {
    const toggleGender = () => onToggle(gender);

    return (
      <Chip
        key={gender}
        isSelected={value.has(gender)}
        label={gender}
        onChange={toggleGender}
      />
    );
  });

  return (
    <Stack direction="row" gap={dimensions[4]}>
      {renderedGenders}
    </Stack>
  );
};

export { GenderList };

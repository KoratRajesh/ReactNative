import { ReactNode } from 'react';
import Constants from 'expo-constants';

import { Chip, Stack } from '@components';

import { dimensions } from '@foundation';

import { Props } from './types';
import { Gender } from '@types';

const genders: Record<string, Gender> =
  Constants.expoConfig?.extra?.userMatchGenders;

const GenderList = ({ value, onToggle }: Props) => {
  const renderedGenders: ReactNode[] = [];
  for (const genderLabel in genders) {
    const genderValue = genders[genderLabel];
    const toggleGender = () => onToggle(genderValue);

    renderedGenders.push(
      <Chip
        key={genderLabel}
        isSelected={value.has(genderValue)}
        label={genderLabel}
        onChange={toggleGender}
      />
    );
  }

  return (
    <Stack direction="row" gap={dimensions[4]}>
      {renderedGenders}
    </Stack>
  );
};

export default GenderList;

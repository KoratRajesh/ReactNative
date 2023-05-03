import { ReactNode } from 'react';
import { View } from 'react-native';
import Constants from 'expo-constants';

import { Chip } from '@components';

import { useUserDetailsMutation, useUserDetailsQuery } from '@hooks';
import { useSelectedGenders } from '../../hooks';

import styles from './styles';

import type { Gender } from '@types';

const genders: Record<string, Gender> =
  Constants.expoConfig?.extra?.userMatchGenders;

const GenderList = () => {
  const { mutate } = useUserDetailsMutation();

  const { data: initialSelectedGenders = [] } = useUserDetailsQuery({
    select: (userData) => userData.matchWithGenders,
    notifyOnChangeProps: ['data'],
  });

  const { selectedGenders, toggleGender } = useSelectedGenders(
    initialSelectedGenders
  );

  const renderedGenders: ReactNode[] = [];
  for (const genderLabel in genders) {
    const genderValue = genders[genderLabel];
    const setToggleGender = () => {
      toggleGender(genderValue);
      if (selectedGenders.size === 0) {
        toggleGender(genderValue);
      } else {
        mutate({
          matchWithGenders: [...selectedGenders],
        });
      }
    };

    renderedGenders.push(
      <Chip
        key={genderLabel}
        isSelected={selectedGenders.has(genderValue)}
        label={genderLabel}
        onChange={setToggleGender}
      />
    );
  }

  return <View style={styles.wrapper}>{renderedGenders}</View>;
};

export default GenderList;

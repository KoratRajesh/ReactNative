import { ReactNode } from 'react';
import { View } from 'react-native';
import Constants from 'expo-constants';

import { GenderCard } from '@components';

import styles from './styles';

import type { Props } from './types';
import type { Gender } from '@types';

const genders: Record<string, Gender> =
  Constants.expoConfig?.extra?.userMatchGenders;

const GenderList = ({ value, onToggle }: Props) => {
  const renderedGenders: ReactNode[] = [];
  for (const genderLabel in genders) {
    const genderValue = genders[genderLabel];
    const toggleGender = () => onToggle(genderValue);

    renderedGenders.push(
      <GenderCard
        key={genderLabel}
        gender={genderValue}
        isSelected={value.has(genderValue)}
        onChange={toggleGender}
      />
    );
  }

  return <View style={styles.wrapper}>{renderedGenders}</View>;
};

export default GenderList;

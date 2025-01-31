import { ReactNode } from 'react';
import { View } from 'react-native';

import { GenderCard } from '@components';

import styles from './styles';

import type { Props } from './types';
import { useFetchInitData } from '@hooks';

const GenderList = ({ value, onToggle }: Props) => {
  const { data: genders } = useFetchInitData({
    select: (data) => data.matchWithGender,
  });
  const renderedGenders: ReactNode[] = [];
  const genderMap: { [key: string]: string } = {
    Male: 'Men',
    Female: 'Women',
  };
  for (const genderLabel in genders) {
    const genderValue = genders[genderLabel];
    const toggleGender = () => {
      onToggle(genderValue);
    };

    renderedGenders.push(
      <GenderCard
        key={genderLabel}
        isOnboarding
        gender={genderMap[genderValue] || genderValue}
        isSelected={value.has(genderValue)}
        onChange={toggleGender}
      />
    );
  }

  return <View style={styles.wrapper}>{renderedGenders}</View>;
};

export default GenderList;

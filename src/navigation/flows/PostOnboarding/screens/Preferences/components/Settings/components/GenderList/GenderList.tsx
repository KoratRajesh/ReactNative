import { ReactNode } from 'react';
import { View } from 'react-native';

import { GenderCard } from '@components';

import { useFetchInitData, useUserDetailsQuery } from '@hooks';
import { useSelectedGenders } from '../../hooks';

import styles from './styles';

const GenderList = ({ onChangeData }) => {
  const { data: genders } = useFetchInitData({
    select: (data) => data.matchWithGender,
  });

  const { data: initialSelectedGenders = [] } = useUserDetailsQuery({
    select: (userData) => userData.matchWithGenders,
    notifyOnChangeProps: ['data'],
  });

  const { selectedGenders, toggleGender } = useSelectedGenders(
    initialSelectedGenders
  );
  const genderMap: { [key: string]: string } = {
    Male: 'Men',
    Female: 'Women',
  };

  const renderedGenders: ReactNode[] = [];
  for (const genderLabel in genders) {
    const genderValue = genders[genderLabel];
    const setToggleGender = () => {
      toggleGender(genderValue);
      if (selectedGenders.size === 0) {
        toggleGender(genderValue);
      } else {
        onChangeData({ matchWithGenders: [...selectedGenders] });

        // mutate({
        //   matchWithGenders: [...selectedGenders],
        // });
      }
    };

    renderedGenders.push(
      <GenderCard
        key={genderLabel}
        gender={genderMap[genderValue] || genderValue}
        isOnboarding={false}
        isSelected={selectedGenders.has(genderValue)}
        variant="vertical"
        onChange={setToggleGender}
      />
    );
  }

  return <View style={styles.wrapper}>{renderedGenders}</View>;
};

export default GenderList;

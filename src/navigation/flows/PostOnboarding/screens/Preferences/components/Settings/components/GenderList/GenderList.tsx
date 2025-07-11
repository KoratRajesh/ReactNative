import { useCallback, useEffect, useMemo, useState } from 'react';
import { View } from 'react-native';
import { GenderCard } from '@components';
import { useFetchInitData, useUserDetailsQuery } from '@hooks';
import styles from './styles';

const genderMap: Record<string, string> = {
  Male: 'Men',
  Female: 'Women',
};

const GenderList = ({ onChangeData }) => {
  const { data: genders } = useFetchInitData();
  const { data: initialSelectedGenders = [] } = useUserDetailsQuery({
    select: (userData) => userData.matchWithGenders,
    notifyOnChangeProps: ['data'],
  });

  const [selectedGenders, setSelectedGenders] = useState<Set<string>>(
    new Set(initialSelectedGenders)
  );

  useEffect(() => {
    setSelectedGenders(new Set(initialSelectedGenders));
  }, [initialSelectedGenders]);

  const toggleGender = useCallback(
    (gender: string) => {
      setSelectedGenders((prev) => {
        const updated = new Set(prev);
        updated.has(gender) ? updated.delete(gender) : updated.add(gender);
        onChangeData({ matchWithGenders: [...updated] });
        return updated;
      });
    },
    [onChangeData]
  );

  const genderCards = useMemo(() => {
    if (!genders?.matchWithGender) return null;
    return Object.entries(genders.matchWithGender).map(([label, value]) => (
      <GenderCard
        key={label}
        gender={genderMap[value] || value}
        isOnboarding={false}
        isSelected={selectedGenders.has(value)}
        variant="vertical"
        onChange={() => toggleGender(value)}
      />
    ));
  }, [genders, selectedGenders, toggleGender]);

  return <View style={styles.wrapper}>{genderCards}</View>;
};

export default GenderList;

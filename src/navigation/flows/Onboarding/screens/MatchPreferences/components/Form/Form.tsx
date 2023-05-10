import { useCallback, useEffect, useState } from 'react';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Constants from 'expo-constants';

import {
  Button,
  OutlinedText,
  WavyBottomSheet,
  WavyDivider,
} from '@components';
import AgeRange from '../AgeRange';
import GenderList from '../GenderList';

import { useUserDetailsMutation, useUserDetailsQuery } from '@hooks';
import { useSelectedGenders } from '../../hooks';

import styles from './styles';
import { dimensions } from '@foundation';

import type { AgeProp, Props } from './types';

const MIN_AGE: number = Constants.expoConfig?.extra?.userMinAge;
const MAX_AGE: number = Constants.expoConfig?.extra?.userMaxAge;

const Form = ({
  initialMaxAge = MAX_AGE,
  initialMinAge = MIN_AGE,
  initialSelectedGenders = [],
  onSubmit,
}: Props) => {
  const { data } = useUserDetailsQuery();

  useEffect(() => {
    console.log('hey there');
  }, [data]);

  const calculateAge = useCallback(
    (birthday: Date) => {
      const today = new Date();
      const birthDate = new Date(birthday);
      let calculatedAge = today.getFullYear() - birthDate.getFullYear();
      const m = today.getMonth() - birthDate.getMonth();
      if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
        calculatedAge--;
      }

      // Calculate the new min and max age values
      let newMinAge = calculatedAge - 2;
      let newMaxAge = calculatedAge + 2;

      // If the new min or max age is outside the initial range, set it to the initial value
      if (newMinAge < initialMinAge) {
        newMinAge = initialMinAge;
      }
      if (newMaxAge > initialMaxAge) {
        newMaxAge = initialMaxAge;
      }

      // Set the new age object
      return [newMinAge, newMaxAge] as AgeProp;
    },
    [initialMaxAge, initialMinAge]
  );

  const { bottom } = useSafeAreaInsets();
  const bottomSheetStyle = {
    paddingBottom: Math.max(bottom, dimensions[6]),
    paddingTop: dimensions[7],
  };

  const { selectedGenders, toggleGender } = useSelectedGenders(
    initialSelectedGenders
  );

  const [ageRange, setAgeRange] = useState<AgeProp>([
    initialMinAge,
    initialMaxAge,
  ]);
  const updateAgeRange = (minAge: number, maxAge: number) => {
    console.log('reached updateage');
    setAgeRange((range) => {
      if (range[0] === minAge && range[1] === maxAge) {
        return range;
      }

      return [minAge, maxAge];
    });
  };

  const isButtonDisabled = selectedGenders.size === 0;
  const { mutate, isLoading } = useUserDetailsMutation();
  const submitHandler = () => {
    mutate(
      {
        matchWithGenders: [...selectedGenders],
        matchWithMaxAge: ageRange[1],
        matchWithMinAge: ageRange[0],
      },
      { onSuccess: onSubmit }
    );
  };
  // /*
  useEffect(() => {
    console.log('popo');
    if (data) {
      const calculatedAge = calculateAge(data.dob);
      setAgeRange(calculatedAge);
    }
  }, [calculateAge, data]);
  // */

  return (
    <>
      <View style={styles.wrapper}>
        <View style={styles.genderSection}>
          <OutlinedText
            shadowVariant="sm"
            style={styles.title}
            variant="h3-pro"
          >
            I’m looking for . . .
          </OutlinedText>

          <GenderList value={selectedGenders} onToggle={toggleGender} />
        </View>
        <WavyDivider />
        <AgeRange value={ageRange} onChange={updateAgeRange} />
      </View>

      <WavyBottomSheet isVisible style={bottomSheetStyle}>
        <Button
          colorScheme="purple"
          isDisabled={isButtonDisabled}
          isLoading={isLoading}
          label="Take me Schmoozing"
          variant="primary"
          onPress={submitHandler}
        />
      </WavyBottomSheet>
    </>
  );
};

export default Form;

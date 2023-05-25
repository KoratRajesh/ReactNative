import { useCallback, useEffect, useState } from 'react';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Constants from 'expo-constants';

import {
  Experimental_Button as ExperimentalButton,
  StyledText,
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
  // const bottomSheetStyle = {
  //   paddingBottom: Math.max(bottom, dimensions[6]),
  //   paddingTop: dimensions[7],
  // };
  const buttonWrapperStyle = { paddingBottom: Math.max(bottom, dimensions[6]) };

  const { selectedGenders, toggleGender } = useSelectedGenders(
    initialSelectedGenders
  );

  const [ageRange, setAgeRange] = useState<AgeProp>([
    initialMinAge,
    initialMaxAge,
  ]);
  const updateAgeRange = (minAge: number, maxAge: number) => {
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
    if (data) {
      const calculatedAge = calculateAge(data.dob);
      setAgeRange(calculatedAge);
    }
  }, [calculateAge, data]);
  // */

  return (
    <>
      <View style={styles.wrapper}>
        <View style={styles.extraTextSection}>
          <StyledText variant="b-ultra">✍🏼 Tell us your preference</StyledText>
          <StyledText variant="b2">
            Which is also important for your profile
          </StyledText>
        </View>
        <View style={styles.genderSection}>
          <StyledText style={styles.title} variant="h4">
            I’m looking for . . .
          </StyledText>

          <GenderList value={selectedGenders} onToggle={toggleGender} />
        </View>
        <AgeRange onboarding value={ageRange} onChange={updateAgeRange} />
      </View>
      <View style={[styles.buttonWrapper, buttonWrapperStyle]}>
        <ExperimentalButton
          isDisabled={isButtonDisabled}
          isLoading={isLoading}
          label="Continue"
          onPress={submitHandler}
        />
      </View>
    </>
  );
};

export default Form;

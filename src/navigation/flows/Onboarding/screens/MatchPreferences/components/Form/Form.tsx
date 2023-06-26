import { useCallback, useState } from 'react';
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
import { getAge } from '@utils';
import { AnalyticsManager, EventEnum } from '@managers';

const MIN_AGE: number = Constants.expoConfig?.extra?.userMinAge;
const MAX_AGE: number = Constants.expoConfig?.extra?.userMaxAge;

const Form = ({ initialSelectedGenders = [], onSubmit }: Props) => {
  const { data } = useUserDetailsQuery();

  const calculateAge = useCallback((birthday: Date) => {
    const calculatedAge = getAge(birthday);
    // Calculate the new min and max age values
    let newMinAge = calculatedAge - 2;
    let newMaxAge = calculatedAge + 2;

    // If the new min or max age is outside the initial range, set it to the initial value
    if (newMinAge < MIN_AGE) {
      newMinAge = MIN_AGE;
    }
    if (newMaxAge > MAX_AGE) {
      newMaxAge = MAX_AGE;
    }

    return [newMinAge, newMaxAge] as AgeProp;
  }, []);

  const { bottom } = useSafeAreaInsets();
  const buttonWrapperStyle = { paddingBottom: Math.max(bottom, dimensions[6]) };

  const { selectedGenders, toggleGender } = useSelectedGenders(
    initialSelectedGenders
  );

  const [ageRange, setAgeRange] = useState<AgeProp>(() =>
    calculateAge(data!.dob)
  );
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
      {
        onSuccess: () => {
          AnalyticsManager.logEvent({
            eventType: EventEnum.OnboardingDatingPreferences,
            eventName: 'Dating Preference Continue Button',
            properties: {
              genders: JSON.stringify([...selectedGenders]),
              maxAge: ageRange[1],
              minAge: ageRange[0],
            },
          });
          if (onSubmit) {
            onSubmit();
          }
        },
      }
    );
  };
  // /*

  return (
    <>
      <View style={styles.wrapper}>
        <View style={styles.extraTextSection}>
          <StyledText variant="b-ultra">✍🏼 Tell us your preference</StyledText>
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

import { useState } from 'react';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Constants from 'expo-constants';
import {
  Button,
  Divider,
  OutlinedText,
  WavyBottomSheet,
} from '@schmoozedating/oasis';
import { dimensions } from '@schmoozedating/oasis/foundation';

import AgeRange from '../AgeRange';
import GenderList from '../GenderList';

import { useUserDetailsMutation } from '@hooks';
import { useSelectedGenders } from '../../hooks';

import styles from './styles';

import { Props } from './types';

const MIN_AGE: number = Constants.expoConfig?.extra?.userMinAge;
const MAX_AGE: number = Constants.expoConfig?.extra?.userMaxAge;

const Form = ({
  initialMaxAge = MAX_AGE,
  initialMinAge = MIN_AGE,
  initialSelectedGenders = [],
  onSubmit,
}: Props) => {
  const { bottom } = useSafeAreaInsets();
  const bottomSheetStyle = {
    paddingBottom: Math.max(bottom, dimensions[6]),
    paddingTop: dimensions[7],
  };

  const { selectedGenders, toggleGender } = useSelectedGenders(
    initialSelectedGenders
  );

  const [ageRange, setAgeRange] = useState<[number, number]>([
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
        <Divider />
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

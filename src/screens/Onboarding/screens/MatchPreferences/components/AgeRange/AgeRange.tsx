import { useState } from 'react';
import { View } from 'react-native';
import Constants from 'expo-constants';

import { RangeSlider, Stack, StyledText } from '@components';

import styles from './styles';
import { dimensions } from '@foundation';

import { Props } from './types';

const MIN_AGE = Constants.expoConfig.extra.userMinAge;
const MAX_AGE = Constants.expoConfig.extra.userMaxAge;

const AgeRange = ({
  initialMaxAge = MAX_AGE,
  initialMinAge = MIN_AGE,
  onChange,
}: Props) => {
  const [ageRange, setAgeRange] = useState([initialMinAge, initialMaxAge]);
  const updateAgeRange = (minAge: number, maxAge: number) => {
    setAgeRange((range) => {
      if (range[0] === minAge && range[1] === maxAge) {
        return range;
      }

      return [minAge, maxAge];
    });

    if (onChange) {
      onChange(minAge, maxAge);
    }
  };

  return (
    <Stack gap={dimensions[2]}>
      <View style={styles.ageRangeHeaderWrapper}>
        <StyledText variant="h4">Age Range</StyledText>

        <View style={styles.ageRangeWrapper}>
          <StyledText style={styles.rangeText} variant="b1-m">
            {ageRange[0]} - {ageRange[1]}
          </StyledText>
        </View>
      </View>
      <RangeSlider
        initialEnd={initialMaxAge}
        initialStart={initialMinAge}
        max={MAX_AGE}
        min={MIN_AGE}
        onChange={updateAgeRange}
      />
    </Stack>
  );
};

export { AgeRange };

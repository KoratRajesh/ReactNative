import { View } from 'react-native';
import Constants from 'expo-constants';

import { RangeSlider, Stack, StyledText } from '@components';

import styles from './styles';
import { dimensions } from '@foundation';

import { Props } from './types';

const MIN_AGE: number = Constants.expoConfig?.extra?.userMinAge;
const MAX_AGE: number = Constants.expoConfig?.extra?.userMaxAge;

const AgeRange = ({ value, onChange }: Props) => {
  return (
    <Stack gap={dimensions[2]}>
      <View style={styles.ageRangeHeaderWrapper}>
        <StyledText variant="h4">Age Range</StyledText>

        <View style={styles.ageRangeWrapper}>
          <StyledText style={styles.rangeText} variant="b1-m">
            {value[0]} - {value[1]}
          </StyledText>
        </View>
      </View>
      <RangeSlider
        initialEnd={value[1]}
        initialStart={value[0]}
        max={MAX_AGE}
        min={MIN_AGE}
        onChange={onChange}
      />
    </Stack>
  );
};

export default AgeRange;

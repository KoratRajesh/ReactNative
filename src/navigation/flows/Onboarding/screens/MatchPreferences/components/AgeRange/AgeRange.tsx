import { View } from 'react-native';

import { RangeSlider, StyledText } from '@components';

import styles from './styles';

import type { Props } from './types';

const AgeRange = ({ value, onChange }: Props) => {
  return (
    <View style={styles.wrapper}>
      <View style={styles.ageRangeHeaderWrapper}>
        <StyledText variant="h4">Age Range</StyledText>

        <View style={styles.ageRangeWrapper}>
          <StyledText style={styles.rangeText} variant="b1-m">
            {value[0]} - {value[1]}
          </StyledText>
        </View>
      </View>
      <RangeSlider
        max={value[1]}
        min={value[0]}
        // max={MAX_AGE}
        // min={MIN_AGE}
        onChange={onChange}
      />
    </View>
  );
};

export default AgeRange;

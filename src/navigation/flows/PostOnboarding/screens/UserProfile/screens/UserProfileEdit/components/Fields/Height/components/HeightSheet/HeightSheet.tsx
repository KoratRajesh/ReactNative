import { useState } from 'react';
import { View } from 'react-native';

import { BaseButton, Slider, StyledText } from '@components';

import { useUserDetailsQuery } from '@hooks';

import styles from './styles';
import { Props } from './types';
import {
  centimetersToFeetAndInches,
  feetAndInchesToCentimeters,
} from '../../../../../utils';

const HeightSheet = ({ onSave, isLoading }: Props) => {
  const { data: height } = useUserDetailsQuery({
    select: (data) => data.height,
  });
  const [localHeight, setLocalHeight] = useState(
    feetAndInchesToCentimeters(height ?? `5' 0"`) ?? 152.5
  );
  const renderHeight = centimetersToFeetAndInches(localHeight);

  return (
    <View style={styles.wrapper}>
      <StyledText style={styles.header} variant="h3">
        What is your height?
      </StyledText>
      <View style={styles.innerWrapper}>
        <View style={styles.height}>
          <StyledText style={styles.heightValue} variant="h2">
            {renderHeight}
          </StyledText>
        </View>
        <View style={styles.sliderWrapper}>
          <Slider
            liveUpdate
            initialValue={localHeight}
            max={213.5} // 7ft
            min={91.75} // 3ft
            variant="experimental"
            onChange={setLocalHeight}
          />
          <BaseButton
            isDisabled={isLoading}
            isLoading={isLoading}
            label="Save"
            variant="white"
            onPress={() => onSave(localHeight)}
          />
        </View>
      </View>
    </View>
  );
};

export default HeightSheet;

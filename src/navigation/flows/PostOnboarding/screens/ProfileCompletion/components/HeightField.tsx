import { StyleSheet, View } from 'react-native';
import { borderRadii, colors, dimensions } from '@foundation';
import FieldHeader from './FieldHeader';
import { useEffect, useState } from 'react';
import { Slider, StyledText } from '@components';
import { RenderedComponentProps } from '../types';
import {
  centimetersToFeetAndInches,
  feetAndInchesToCentimeters,
} from '../../UserProfile/screens/UserProfileEdit/utils';

const HeightField = ({ onValueChange, userData }: RenderedComponentProps) => {
  const getInitialHeight = () => {
    const h = userData?.height;
    return feetAndInchesToCentimeters(h || `5' 0"`) || 152.5;
  };

  const [localHeight, setLocalHeight] = useState(getInitialHeight());
  const renderHeight = centimetersToFeetAndInches(localHeight);

  useEffect(() => {
    const h = userData?.height;
    if (h) {
      setLocalHeight(feetAndInchesToCentimeters(h) || 152.5);
    }
  }, [userData?.height]);

  useEffect(() => {
    onValueChange(true, { height: renderHeight });
  }, [localHeight, onValueChange, renderHeight]);

  return (
    <View style={styles.wrap}>
      <FieldHeader field="height" />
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
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  height: {
    alignSelf: 'center',
    backgroundColor: colors.primary.blueShadesBlue_10,
    borderRadius: borderRadii.full,
    paddingHorizontal: dimensions[3],
    paddingVertical: dimensions[1],
  },
  heightValue: {
    color: colors.primary.yaleBlue,
  },
  innerWrapper: { gap: dimensions[8] },
  sliderWrapper: {
    gap: dimensions[12],
  },
  wrap: { flex: 1, gap: dimensions[6], padding: dimensions[5] },
});

export default HeightField;

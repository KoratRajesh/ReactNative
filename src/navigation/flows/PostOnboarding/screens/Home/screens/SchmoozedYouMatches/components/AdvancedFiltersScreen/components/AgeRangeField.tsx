import { Dimensions, StyleSheet, View } from 'react-native';
import { Styled, StyledText, dimensionsText } from '@components';
import { borderRadii, colors } from '@foundation';

import MultiSlider from '@ptomasroos/react-native-multi-slider';
import { dimensions } from '@foundation';
import { useState } from 'react';

const AgeRangeField = () => {
  const [ageRange, setAgeRange] = useState<[number, number]>([18, 45]);
  return (
    <View>
      <StyledText>Age Range</StyledText>
      <MultiSlider
        allowOverlap
        enableLabel
        enabledOne
        enabledTwo
        isMarkersSeparated
        containerStyle={{ height: 40 }}
        markerOffsetY={4}
        max={45}
        min={18}
        sliderLength={Dimensions.get('screen').width - 80}
        values={[ageRange[0], ageRange[1]]}
        customLabel={(props) => {
          const {
            oneMarkerLeftPosition,
            twoMarkerLeftPosition,
            oneMarkerValue,
            twoMarkerValue,
          } = props;

          const width = 40;
          return (
            <View style={{ position: 'relative' }}>
              {Number.isFinite(oneMarkerLeftPosition) &&
                Number.isFinite(oneMarkerValue) && (
                  <View
                    style={[
                      styles.sliderLabel,
                      {
                        left: oneMarkerLeftPosition - width / 2 + 10,
                        opacity: 1,
                      },
                    ]}
                  >
                    <StyledText style={styles.sliderLabelText} variant="b2-m">
                      {oneMarkerValue}
                    </StyledText>
                  </View>
                )}

              {Number.isFinite(twoMarkerLeftPosition) &&
                Number.isFinite(twoMarkerValue) && (
                  <View
                    style={[
                      styles.sliderLabel,
                      {
                        left: twoMarkerLeftPosition - width / 2 + 10,
                        opacity: 1,
                      },
                    ]}
                  >
                    <StyledText style={styles.sliderLabelText} variant="b2-m">
                      {twoMarkerValue}
                    </StyledText>
                  </View>
                )}
            </View>
          );
        }}
        customMarkerLeft={() => {
          return <View style={styles.customMarker} />;
        }}
        customMarkerRight={() => {
          return <View style={styles.customMarker} />;
        }}
        minMarkerOverlapDistance={
          ageRange[0] === 18 || ageRange[1] === 45 ? 50 : 50
        }
        selectedStyle={{
          backgroundColor: colors.primary.yaleBlue,
        }}
        trackStyle={{
          height: 8,
          backgroundColor: colors.common.white,
          borderRadius: borderRadii['lg'],
        }}
        onValuesChangeFinish={() => {
        //   updateSwipeEnabled(true);
        //   setIsLabelVisible(false);
        //   setLow(values[0]);
        //   setHigh(values[1]);
        //   onChange(values[0], values[1]);
        }}
        onValuesChangeStart={() => {
        //   updateSwipeEnabled(false);
        //   setIsLabelVisible(true);
        }}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  customMarker: {
    aspectRatio: 1,
    backgroundColor: colors.monoVariants.chillGrey_1,
    borderColor: colors.primary.yaleBlue,
    borderRadius: borderRadii['full'],
    borderWidth: 2,
    height: 24,
  },

  sliderLabel: {
    alignItems: 'center',
    backgroundColor: colors.primary.blueShadesBlue_4,
    borderRadius: 20,
    bottom: 0,
    justifyContent: 'center',
    minHeight: 24,
    minWidth: 24,
    paddingHorizontal: 4.5,
    paddingVertical: 2.5,
    position: 'absolute',
  },
  sliderLabelText: {
    alignItems: 'center',
    color: colors.common.white,
    fontSize: 12,
    fontStyle: 'normal',
    textAlign: 'center',
  },
});

export default AgeRangeField;

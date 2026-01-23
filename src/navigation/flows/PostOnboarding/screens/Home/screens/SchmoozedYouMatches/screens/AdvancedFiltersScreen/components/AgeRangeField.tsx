import { Dimensions, StyleSheet, View } from 'react-native';
import { InnerShadowView, StyledText } from '@components';
import { borderRadii, borderWidths, colors, innerShadows } from '@foundation';
import MultiSlider from '@ptomasroos/react-native-multi-slider';
import { useState } from 'react';

const thumbShadow = innerShadows.sm;
const thumbShadowOffset = {
  x: thumbShadow.x - borderWidths.thicker,
  y: thumbShadow.y - borderWidths.thicker,
};

const AgeRangeField = ({
  initialValue = [18, 45],
  onChange,
}: {
  initialValue?: [number, number];
  onChange: (value: [number, number]) => void;
}) => {
  const [ageRange, setAgeRange] = useState<[number, number]>(initialValue);
  const isSameAge = ageRange[0] === ageRange[1];
  return (
    <View style={styles.wrapper}>
      <StyledText>What’s their age? </StyledText>
      <StyledText style={styles.ageRangeText} variant="b2-m">
        {isSameAge ? 'Only ' : 'Between '}
        <StyledText style={styles.ageRangeTextBlue} variant="b2-m">
          {isSameAge ? ageRange[0] : `${ageRange[0]} & ${ageRange[1]}`}
        </StyledText>
      </StyledText>
      <MultiSlider
        allowOverlap
        enabledOne
        enabledTwo
        isMarkersSeparated
        containerStyle={styles.containerStyle}
        markerOffsetY={4}
        max={45}
        min={18}
        selectedStyle={styles.selectedStyle}
        sliderLength={Dimensions.get('screen').width - 80}
        trackStyle={styles.trackStyle}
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
            <View style={styles.sliderWrap}>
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
          return (
            <View style={{ marginRight: isSameAge ? 6 : 0 }}>
              <InnerShadowView
                shadowOffset={thumbShadowOffset}
                style={styles.customMarker}
              />
            </View>
          );
        }}
        customMarkerRight={() => {
          return (
            <View style={{ marginLeft: isSameAge ? 6 : 0 }}>
              <InnerShadowView
                shadowOffset={thumbShadowOffset}
                style={styles.customMarker}
              />
            </View>
          );
        }}
        minMarkerOverlapDistance={
          ageRange[0] === 18 || ageRange[1] === 45 ? 50 : 50
        }
        onValuesChange={(values) => {
          setAgeRange(() => [values[0], values[1]]);
          onChange([values[0], values[1]]);
        }}
        onValuesChangeFinish={(values) => {
          setAgeRange(() => [values[0], values[1]]);
          onChange([values[0], values[1]]);
        }}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  ageRangeText: {
    color: colors.typography.onyx,
  },
  ageRangeTextBlue: {
    color: colors.primary.yaleBlue,
  },
  containerStyle: {
    height: 40,
  },
  customMarker: {
    aspectRatio: 1,
    backgroundColor: colors.monoVariants.chillGrey_1,
    borderColor: colors.primary.yaleBlue,
    borderRadius: borderRadii['full'],
    borderWidth: 2,
    height: 24,
  },
  selectedStyle: {
    backgroundColor: colors.primary.yaleBlue,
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
  sliderWrap: {
    position: 'relative',
  },
  trackStyle: {
    backgroundColor: colors.monoVariants.chillGrey_2,
    borderRadius: borderRadii['lg'],
    height: 8,
  },
  wrapper: {
    gap: 8,
  },
});

export default AgeRangeField;

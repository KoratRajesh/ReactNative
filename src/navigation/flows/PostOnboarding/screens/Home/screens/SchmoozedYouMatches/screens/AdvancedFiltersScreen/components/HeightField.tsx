import { InnerShadowView, StyledText } from '@components';
import { StyleSheet, View } from 'react-native';
import { borderRadii, borderWidths, colors, innerShadows } from '@foundation';

import FastImage from '@d11/react-native-fast-image';
import MultiSlider from '@ptomasroos/react-native-multi-slider';
import { centimetersToFeetAndInches } from '@navigation/flows/PostOnboarding/screens/UserProfile/screens/UserProfileEdit/utils';
import { useState } from 'react';

const thumbShadow = innerShadows.sm;
const thumbShadowOffset = {
  x: thumbShadow.x - borderWidths.thicker,
  y: thumbShadow.y - borderWidths.thicker,
};

const HeightField = ({
  onChange,
  initialValue = [150, 190],
}: {
  onChange: (value: [number, number]) => void;
  initialValue?: [number, number];
}) => {
  const [heightRange, setHeightRange] =
    useState<[number, number]>(initialValue);

  const heightLowLabel = centimetersToFeetAndInches(heightRange[0]);
  const heightHighLabel = centimetersToFeetAndInches(heightRange[1]);
  const isSameHeight = heightLowLabel === heightHighLabel;

  return (
    <View style={styles.wrapper}>
      <View style={styles.header}>
        <FastImage
          source={require('@images/user-profile-edit-screen/height.webp')}
          style={styles.headerIcon}
        />
        <StyledText>What&apos;s their height</StyledText>
      </View>
      <StyledText style={styles.heightRangeText} variant="b2-m">
        {isSameHeight ? 'Only ' : 'Between '}
        <StyledText style={styles.heightRangeTextBlue} variant="b2-m">
          {isSameHeight
            ? heightLowLabel
            : `${heightLowLabel} & ${heightHighLabel}`}
        </StyledText>
      </StyledText>
      <MultiSlider
        allowOverlap
        enabledOne
        enabledTwo
        isMarkersSeparated
        containerStyle={styles.containerStyle}
        markerOffsetY={4}
        max={213.5} // 7ft
        min={91.75} // 3ft
        selectedStyle={styles.selectedStyle}
        trackStyle={styles.trackStyle}
        values={heightRange}
        customMarkerLeft={() => {
          return (
            <View style={{ marginRight: isSameHeight ? 6 : 0 }}>
              <InnerShadowView
                shadowOffset={thumbShadowOffset}
                style={styles.customMarker}
              />
            </View>
          );
        }}
        customMarkerRight={() => {
          return (
            <View style={{ marginLeft: isSameHeight ? 6 : 0 }}>
              <InnerShadowView
                shadowOffset={thumbShadowOffset}
                style={styles.customMarker}
              />
            </View>
          );
        }}
        minMarkerOverlapDistance={
          heightRange[0] === 150 || heightRange[1] === 190 ? 50 : 50
        }
        onValuesChange={(values) => {
          setHeightRange(values as [number, number]);
          onChange([values[0], values[1]]);
        }}
        onValuesChangeFinish={(values) => {
          setHeightRange(values as [number, number]);
          onChange([values[0], values[1]]);
        }}
        onValuesChangeStart={() => {
          setHeightRange(heightRange);
          onChange([heightRange[0], heightRange[1]]);
        }}
      />
    </View>
  );
};

const styles = StyleSheet.create({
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
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 8,
  },
  headerIcon: {
    height: 16,
    width: 16,
  },
  heightRangeText: {
    color: colors.typography.onyx,
  },
  heightRangeTextBlue: {
    color: colors.primary.yaleBlue,
  },
  selectedStyle: {
    backgroundColor: colors.primary.yaleBlue,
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

export default HeightField;

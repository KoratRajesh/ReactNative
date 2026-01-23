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
}: {
  onChange: (value: [number, number]) => void;
}) => {
  const [heightRange, setHeightRange] = useState<[number, number]>([150, 190]);

  const heightLowLabel = centimetersToFeetAndInches(heightRange[0]);
  const heightHighLabel = centimetersToFeetAndInches(heightRange[1]);

  return (
    <View style={{ gap: 4 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        <FastImage
          source={require('@images/user-profile-edit-screen/height.webp')}
          style={{ width: 16, height: 16 }}
        />
        <StyledText>What&apos;s their height</StyledText>
      </View>
      <StyledText
        variant="b2-m"
        style={{
          color: colors.typography.onyx,
        }}
      >
        {heightLowLabel === heightHighLabel ? 'Only ' : 'Between '}
        <StyledText style={{ color: colors.primary.yaleBlue }} variant="b2-m">
          {heightLowLabel === heightHighLabel
            ? heightLowLabel
            : `${heightLowLabel} & ${heightHighLabel}`}
        </StyledText>
      </StyledText>
      <MultiSlider
        allowOverlap
        enabledOne
        enabledTwo
        isMarkersSeparated
        containerStyle={{ height: 40 }}
        markerOffsetY={4}
        max={213.5} // 7ft
        min={91.75} // 3ft
        values={heightRange}
        customMarkerLeft={() => {
          return (
            <InnerShadowView
              shadowOffset={thumbShadowOffset}
              style={styles.customMarker}
            />
          );
        }}
        customMarkerRight={() => {
          return (
            <InnerShadowView
              shadowOffset={thumbShadowOffset}
              style={styles.customMarker}
            />
          );
        }}
        minMarkerOverlapDistance={
          heightRange[0] === 150 || heightRange[1] === 190 ? 50 : 50
        }
        selectedStyle={{
          backgroundColor: colors.primary.yaleBlue,
        }}
        trackStyle={{
          height: 8,
          backgroundColor: colors.monoVariants.chillGrey_2,
          borderRadius: borderRadii['lg'],
        }}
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
  customMarker: {
    aspectRatio: 1,
    backgroundColor: colors.monoVariants.chillGrey_1,
    borderColor: colors.primary.yaleBlue,
    borderRadius: borderRadii['full'],
    borderWidth: 2,
    height: 24,
  },
});

export default HeightField;

import { Dimensions, StyleSheet, View } from 'react-native';
import { InnerShadowView, StyledText } from '@components';
import { borderRadii, borderWidths, colors, innerShadows } from '@foundation';
import MultiSlider, { LabelProps } from '@ptomasroos/react-native-multi-slider';
import { JSX, memo, useCallback, useEffect, useState } from 'react';
import FastImage, { FastImageProps } from '@d11/react-native-fast-image';

const thumbShadow = innerShadows.sm;
const thumbShadowOffset = {
  x: thumbShadow.x - borderWidths.thicker,
  y: thumbShadow.y - borderWidths.thicker,
};

interface RangeSliderFieldProps {
  formatLabel?: (value: number) => string;
  iconSource?: FastImageProps['source'];
  icon?: JSX.Element;
  initialValue?: [number, number];
  max: number;
  min: number;
  onChange: (value: [number, number]) => void;
  onValuesChangeStart?: () => void;
  showCustomLabels?: boolean;
  sliderWidth?: number;
  title: string;
}

const RangeSliderField = memo(
  ({
    formatLabel = (value) => value.toString(),
    icon,
    iconSource,
    initialValue = [18, 45],
    max,
    min,
    onChange,
    onValuesChangeStart,
    showCustomLabels = false,
    sliderWidth = Dimensions.get('screen').width - 80,
    title,
  }: RangeSliderFieldProps) => {
    const [range, setRange] = useState<[number, number]>(initialValue);
    useEffect(() => {
      setRange(initialValue);
    }, [initialValue]);

    const lowLabel = formatLabel(range[0]);
    const highLabel = formatLabel(range[1]);
    const isSameValue = lowLabel === highLabel;

    const handleValuesChange = useCallback(
      (values: number[]) => {
        const newRange: [number, number] = [values[0], values[1]];
        setRange(newRange);
        onChange(newRange);
      },
      [onChange]
    );

    const renderCustomMarkerLeft = useCallback(
      () => (
        <View style={{ marginRight: isSameValue ? 14 : 0 }}>
          <InnerShadowView
            shadowOffset={thumbShadowOffset}
            style={styles.customMarker}
          />
        </View>
      ),
      [isSameValue]
    );

    const renderCustomMarkerRight = useCallback(
      () => (
        <View style={{ marginLeft: isSameValue ? 14 : 0 }}>
          <InnerShadowView
            shadowOffset={thumbShadowOffset}
            style={styles.customMarker}
          />
        </View>
      ),
      [isSameValue]
    );

    const renderCustomLabel = useCallback(
      (props: LabelProps) => {
        if (!showCustomLabels) return null;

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
      },
      [showCustomLabels]
    );

    return (
      <View style={styles.wrapper}>
        <View style={styles.header}>
          {icon ? (
            icon
          ) : iconSource ? (
            <FastImage source={iconSource} style={styles.headerIcon} />
          ) : null}
          <StyledText>{title}</StyledText>
        </View>
        <StyledText style={styles.rangeText} variant="b2-m">
          {isSameValue ? 'Exact ' : 'Between '}
          <StyledText style={styles.rangeTextBlue} variant="b2-m">
            {isSameValue ? lowLabel : `${lowLabel} & ${highLabel}`}
          </StyledText>
        </StyledText>
        <MultiSlider
          allowOverlap
          enabledOne
          enabledTwo
          isMarkersSeparated
          containerStyle={styles.containerStyle}
          customLabel={showCustomLabels ? renderCustomLabel : undefined}
          customMarkerLeft={renderCustomMarkerLeft}
          customMarkerRight={renderCustomMarkerRight}
          markerOffsetY={4}
          max={max}
          min={min}
          minMarkerOverlapDistance={50}
          selectedStyle={styles.selectedStyle}
          sliderLength={sliderWidth}
          trackStyle={styles.trackStyle}
          values={range}
          onValuesChange={handleValuesChange}
          onValuesChangeFinish={handleValuesChange}
          onValuesChangeStart={onValuesChangeStart}
        />
      </View>
    );
  }
);

const styles = StyleSheet.create({
  containerStyle: {
    height: 28,
    left: 6,
  },
  customMarker: {
    aspectRatio: 1,
    backgroundColor: colors.monoVariants.chillGrey_1,
    borderColor: colors.primary.yaleBlue,
    borderRadius: borderRadii['full'],
    borderWidth: 1.6,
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
  rangeText: {
    color: colors.typography.onyx,
  },
  rangeTextBlue: {
    color: colors.primary.yaleBlue,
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

export default RangeSliderField;

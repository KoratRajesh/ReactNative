import { useEffect, useState } from 'react';
import { LayoutChangeEvent, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

import Thumb from '../Thumb';

import { convertOffsetToValue, convertValueToOffset } from '../utils';

import styles from './styles';
import { colors, dimensions, gridSystem } from '@foundation';

import type { Props } from './types';

const THUMB_SIZE = dimensions[6];

// TODO: Add story for this component.
const RangeSlider = ({
  initialValue,
  max,
  min,
  onChange,
  onSlidingStart,
  hasLabel = false,
  liveUpdate = false,
  borderWidth,
}: Props) => {
  const [width, setWidth] = useState(() =>
    gridSystem.nestedGrid.getWidthByColumns(6)
  );
  const setSliderWidth = ({ nativeEvent }: LayoutChangeEvent) => {
    setWidth(nativeEvent.layout.width);
  };

  const thumbTranslationX = useSharedValue(
    convertValueToOffset({
      max,
      min,
      width: gridSystem.nestedGrid.getWidthByColumns(6),
      thumbWidth: THUMB_SIZE,
      value: initialValue ?? min,
    })
  );

  useEffect(() => {
    const newTranslation = convertValueToOffset({
      max,
      min,
      width,
      thumbWidth: THUMB_SIZE,
      value: initialValue ?? min,
    });
    thumbTranslationX.value = withTiming(newTranslation);
  }, [initialValue, thumbTranslationX, width, max, min]);

  const selectedTrackStyle = useAnimatedStyle(() => {
    return {
      left: 0,
      right: width - (thumbTranslationX.value + THUMB_SIZE / 2),
    };
  });

  const firstThumbChangeHandler = (translateX: number) => {
    if (onChange) {
      const value = convertOffsetToValue({
        max,
        min,
        width,
        offset: translateX,
        thumbWidth: THUMB_SIZE,
      });

      onChange(value);
    }
  };
  const selectedStyles = {
    ...styles.selectedTrack,
    backgroundColor: colors.primary.yaleBlue,
  };

  return (
    <View style={[styles.wrapper, !hasLabel ? styles.labelLessWrapper : null]}>
      <View style={styles.track} onLayout={setSliderWidth}>
        <Animated.View style={[selectedStyles, selectedTrackStyle]} />
      </View>

      <Thumb
        borderWidth={borderWidth}
        hasLabel={hasLabel}
        labelMax={max}
        labelMin={min}
        liveUpdate={liveUpdate}
        maxTranslateX={width - THUMB_SIZE}
        minTranslateX={0}
        trackWidth={width - THUMB_SIZE}
        translateX={thumbTranslationX}
        onDragEnd={firstThumbChangeHandler}
        onDragStart={onSlidingStart}
      />
    </View>
  );
};

export default RangeSlider;

import { useEffect, useRef, useState } from 'react';
import { LayoutChangeEvent, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useDerivedValue,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

import Thumb from '../Thumb';

import styles from './styles';
import { dimensions, gridSystem } from '@foundation';

import type { Props } from './types';

const THUMB_SIZE = dimensions[6];

// TODO: Add story for this component.
const RangeSlider = ({
  // initialStart,
  // initialEnd,
  max,
  min,
  onChange,
}: Props) => {
  const [width, setWidth] = useState(() =>
    gridSystem.nestedGrid.getWidthByColumns(6)
  );
  const setSliderWidth = ({ nativeEvent }: LayoutChangeEvent) => {
    console.log('reached');
    setWidth(nativeEvent.layout.width);
  };

  const firstThumbTranslationX = useSharedValue(0);
  const secondThumbTranslationX = useSharedValue(width - THUMB_SIZE);

  const initialValuesRef = useRef({
    start: 20,
    end: 24,
  });
  useEffect(() => {
    const initialStartValue = initialValuesRef.current.start;
    const firstThumbProportion = (initialStartValue - min) / (max - min);
    const firstThumbTranslateX = firstThumbProportion * width;
    firstThumbTranslationX.value = withTiming(firstThumbTranslateX);

    const initialEndValue = initialValuesRef.current.end;
    const secondThumbProportion = (initialEndValue - min) / (max - min);
    const secondThumbTranslateX = secondThumbProportion * width - THUMB_SIZE;
    secondThumbTranslationX.value = withTiming(secondThumbTranslateX);
  }, [firstThumbTranslationX, secondThumbTranslationX, width, max, min]);
  console.log({
    firstThumbTranslationX: firstThumbTranslationX.value,
    secondThumbTranslationX: secondThumbTranslationX.value,
    width,
    max,
    min,
    initialValuesRef,
    // secondDiv: secondThumbTranslationX.value / width,
    // firstDiv: firstThumbTranslationX.value / width
  });

  const selectedTrackStyle = useAnimatedStyle(() => {
    return {
      left: firstThumbTranslationX.value + THUMB_SIZE / 2,
      right: width - (secondThumbTranslationX.value + THUMB_SIZE / 2),
    };
  });

  const firstThumbChangeHandler = (translateX: number) => {
    if (onChange) {
      const start = Math.round(min + (max - min) * (translateX / width));
      const end = Math.round(
        min + (max - min) * (secondThumbTranslationX.value / width)
      );

      onChange(start, end);
    }
  };

  const secondThumbChangeHandler = (translateX: number) => {
    if (onChange) {
      const start = Math.round(
        min + (max - min) * (firstThumbTranslationX.value / width)
      );
      const end = Math.round(min + (max - min) * (translateX / width));
      console.log(start, end);
      onChange(start, end);
    }
  };

  const firstThumbMaxTranslation = useDerivedValue(() => {
    return secondThumbTranslationX.value - THUMB_SIZE;
  });
  const secondThumbMinTranslation = useDerivedValue(() => {
    return firstThumbTranslationX.value + THUMB_SIZE;
  });

  return (
    <View style={styles.wrapper}>
      <View style={styles.track} onLayout={setSliderWidth}>
        <Animated.View style={[styles.selectedTrack, selectedTrackStyle]} />
      </View>

      <Thumb
        hasLabel
        labelMax={max}
        labelMin={min}
        maxTranslateX={firstThumbMaxTranslation}
        minTranslateX={0}
        trackWidth={width}
        translateX={firstThumbTranslationX}
        onDragEnd={firstThumbChangeHandler}
      />
      <Thumb
        hasLabel
        labelMax={max}
        labelMin={min}
        maxTranslateX={width - THUMB_SIZE}
        minTranslateX={secondThumbMinTranslation}
        trackWidth={width}
        translateX={secondThumbTranslationX}
        translateXOffset={THUMB_SIZE}
        onDragEnd={secondThumbChangeHandler}
      />
    </View>
  );
};

export default RangeSlider;

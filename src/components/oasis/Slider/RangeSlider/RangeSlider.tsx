import { useEffect, useRef, useState } from 'react';
import { LayoutChangeEvent, TextInput, View } from 'react-native';
import Animated, {
  runOnJS,
  useAnimatedProps,
  useAnimatedStyle,
  useDerivedValue,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';

import { InnerShadowView } from '../../ShadowView';

import styles from './styles';
import {
  borderWidths,
  dimensions,
  gridSystem,
  innerShadows,
} from '@foundation';

import type { Props, ThumbProps } from './types';

const THUMB_SIZE = dimensions[6];

const thumbShadow = innerShadows.sm;
const thumbShadowOffset = {
  x: thumbShadow.x - borderWidths.thicker,
  y: thumbShadow.y - borderWidths.thicker,
};

const AnimatedTextInput = Animated.createAnimatedComponent(TextInput);

// TODO: Add story for this component.
const RangeSlider = ({
  initialStart,
  initialEnd,
  max,
  min,
  onChange,
}: Props) => {
  const [width, setWidth] = useState(() =>
    gridSystem.nestedGrid.getWidthByColumns(6)
  );
  const setSliderWidth = ({ nativeEvent }: LayoutChangeEvent) => {
    setWidth(nativeEvent.layout.width);
  };

  const firstThumbTranslationX = useSharedValue(0);
  const secondThumbTranslationX = useSharedValue(width - THUMB_SIZE);

  const initialValuesRef = useRef({
    start: initialStart ?? min,
    end: initialEnd ?? max,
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
        labelMax={max}
        labelMin={min}
        maxTranslateX={firstThumbMaxTranslation}
        minTranslateX={0}
        trackWidth={width}
        translateX={firstThumbTranslationX}
        onDragEnd={firstThumbChangeHandler}
      />
      <Thumb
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

const Thumb = ({
  translateXOffset = 0,
  labelMax,
  labelMin,
  maxTranslateX,
  minTranslateX,
  translateX,
  trackWidth,
  onDragEnd,
}: ThumbProps) => {
  const start = useSharedValue(0);
  const gesture = Gesture.Pan()
    .onStart(() => {
      start.value = translateX.value;
    })
    .onUpdate((e) => {
      const max =
        typeof maxTranslateX === 'number' ? maxTranslateX : maxTranslateX.value;
      const min =
        typeof minTranslateX === 'number' ? minTranslateX : minTranslateX.value;

      translateX.value = Math.min(
        max,
        Math.max(min, e.translationX + start.value)
      );
    })
    .onEnd(() => {
      start.value = translateX.value;
      if (onDragEnd) {
        runOnJS(onDragEnd)(start.value + translateXOffset);
      }
    });

  const thumbStyle = useAnimatedStyle(() => {
    return { transform: [{ translateX: translateX.value }] };
  });

  const labelProps = useAnimatedProps(() => {
    const labelValue = Math.round(
      labelMin +
        (labelMax - labelMin) *
          ((translateX.value + translateXOffset) / trackWidth)
    );

    return {
      editable: false,
      text: `${labelValue}`,
      defaultValue: `${labelValue}`,
    };
  });

  return (
    <GestureDetector gesture={gesture}>
      <Animated.View style={[styles.thumbWrapper, thumbStyle]}>
        <View style={styles.thumbLabelWrapper}>
          <AnimatedTextInput
            animatedProps={labelProps}
            style={styles.thumbLabel}
          />
        </View>
        <InnerShadowView
          shadowOffset={thumbShadowOffset}
          style={styles.thumb}
        />
      </Animated.View>
    </GestureDetector>
  );
};

export default RangeSlider;

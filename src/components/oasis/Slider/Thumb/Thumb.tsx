import { TextInput, View } from 'react-native';
import Animated, {
  runOnJS,
  useAnimatedProps,
  useAnimatedStyle,
  useSharedValue,
} from 'react-native-reanimated';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';

import { InnerShadowView } from '../../ShadowView';
import Show from '../../Show';

import styles from './styles';
import { borderWidths, innerShadows } from '@foundation';

import type { Props } from './types';

const AnimatedTextInput = Animated.createAnimatedComponent(TextInput);

const thumbShadow = innerShadows?.sm;
const thumbShadowOffset = {
  x: (thumbShadow?.x ?? 0) - (borderWidths?.thicker ?? 0),
  y: (thumbShadow?.y ?? 0) - (borderWidths?.thicker ?? 0),
};

const Thumb = ({
  labelMax,
  labelMin,
  maxTranslateX,
  minTranslateX,
  translateX,
  trackWidth,
  onDragEnd,
  onDragStart,
  hasLabel = false,
  translateXOffset = 0,
  liveUpdate = false,
  borderWidth = 2,
}: Props) => {
  const start = useSharedValue(0);
  const gesture = Gesture.Pan()
    .onStart(() => {
      start.value = translateX.value;
      if (onDragStart) {
        runOnJS(onDragStart)();
      }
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
      if (onDragEnd && liveUpdate) {
        runOnJS(onDragEnd)(translateX.value + translateXOffset);
      }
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
      (labelMin || 0) +
        ((labelMax || 0) - (labelMin || 0)) *
          ((translateX.value + (translateXOffset || 0)) / (trackWidth || 1))
    );

    return {
      editable: false,
      text: `${labelValue}`,
      defaultValue: `${labelValue}`,
    };
  });

  return (
    <GestureDetector gesture={gesture}>
      <Animated.View
        style={[
          styles.thumbWrapper,
          !hasLabel ? styles.labelLessThumbWrapper : null,
          thumbStyle,
        ]}
      >
        <Show when={hasLabel}>
          <View style={styles.thumbLabelWrapper}>
            <AnimatedTextInput
              animatedProps={labelProps}
              style={styles.thumbLabel}
            />
          </View>
        </Show>
        <InnerShadowView
          shadowOffset={thumbShadowOffset}
          style={[styles.thumb, { borderWidth }]}
        />
      </Animated.View>
    </GestureDetector>
  );
};

export default Thumb;

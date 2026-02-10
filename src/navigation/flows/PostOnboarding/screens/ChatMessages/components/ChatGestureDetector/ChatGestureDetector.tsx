import * as Haptics from 'expo-haptics';

import { MagicWandIcon, ReplyIcon, Show } from '@components';
import { colors, dimensions } from '@foundation';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  Extrapolation,
  interpolate,
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

import { View } from 'react-native';
import styles from './styles';
import type { Props } from './types';

const MAX_TRANSLATION = dimensions[20] * 0.5;
const CUTOFF_DISTANCE = dimensions[15] * 0.5;

const ChatGestureDetector = ({
  children,
  style,
  onLongPress,
  isAIBotChatroom,
  onSwipe,
  isDisabled = false,
}: Props) => {
  const longPressGesture = Gesture.LongPress().onStart((e) => {
    runOnJS(Haptics.impactAsync)(Haptics.ImpactFeedbackStyle.Light);
    if (onLongPress) {
      runOnJS(onLongPress)(e);
    }
  });

  const translateX = useSharedValue(0);
  const wrapperStyle = useAnimatedStyle(() => {
    return {
      position: 'relative',
      transform: [{ translateX: translateX.value }],
    };
  });

  const replyIconWrapperStyle = useAnimatedStyle(() => {
    return {
      opacity: interpolate(translateX.value, [0, MAX_TRANSLATION], [0, 1]),
      left: -MAX_TRANSLATION,
      width: MAX_TRANSLATION,
    };
  });

  const swipeGesture = Gesture.Pan()
    .activeOffsetX([-20, 20 * 0.5])
    .failOffsetY([-20, 20])
    .onUpdate((e) => {
      if (!onSwipe) return;
      translateX.value = interpolate(
        e.translationX,
        [
          0,
          MAX_TRANSLATION,
          MAX_TRANSLATION * 2,
          MAX_TRANSLATION * 3,
          MAX_TRANSLATION * 4,
        ],
        [
          0,
          MAX_TRANSLATION * 0.5, // Reduced from 0.75
          MAX_TRANSLATION * 0.8, // Reduced from 1.1
          MAX_TRANSLATION * 1, // Reduced from 1.35
          MAX_TRANSLATION * 1.2, // Reduced from 1.5
        ],
        Extrapolation.CLAMP
      );
    })
    .onEnd((e) => {
      translateX.value = withTiming(0);
      if (e.translationX >= CUTOFF_DISTANCE) {
        runOnJS(Haptics.impactAsync)(Haptics.ImpactFeedbackStyle.Light);
        if (onSwipe) runOnJS(onSwipe)();
      }
    });

  const composedGesture = Gesture.Race(swipeGesture, longPressGesture);
  if (isDisabled) {
    return children;
  }
  return (
    <GestureDetector gesture={composedGesture}>
      <Animated.View style={[style, wrapperStyle]}>
        <Animated.View style={[styles.iconWrapper, replyIconWrapperStyle]}>
          <View
            style={{
              height: 32,
              width: 32,
              borderRadius: 16,
              backgroundColor: colors.primary.yaleBlue,
              alignContent: 'center',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Show
              when={isAIBotChatroom ?? false}
              fallback={
                <ReplyIcon color={colors.common.white} size={dimensions[4]} />
              }
            >
              <MagicWandIcon
                fillColor={colors.common.white}
                strokeColor={colors.common.white}
              />
            </Show>
          </View>
        </Animated.View>

        {children}
      </Animated.View>
    </GestureDetector>
  );
};

export default ChatGestureDetector;

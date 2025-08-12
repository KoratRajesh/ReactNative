import { Pressable, View } from 'react-native';
import { StyledText } from '@components';
import styles from './styles';
import Animated, {
  FadeIn,
  FadeOut,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import Tip from '@components/oasis/Tooltip/Tip';
import { colors } from '@foundation';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useEffect } from 'react';

const ShortcutIntroduction = ({
  onPressShortcutTab,
  onClose,
}: {
  onClose?: () => void;
  onPressShortcutTab?: () => void;
}) => {
  const scale = useSharedValue(0.8);
  const { bottom } = useSafeAreaInsets();

  useEffect(() => {
    scale.value = withSpring(1, {
      damping: 12,
      stiffness: 150,
    });
    return () => {
      scale.value = withTiming(0.8, { duration: 150 });
    };
  }, [scale]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <View style={styles.wrapper}>
      <Pressable style={styles.backgroundWrapper} onPress={onClose} />
      <Animated.View
        entering={FadeIn.duration(500)}
        exiting={FadeOut.duration(200)}
        style={[styles.toolTipWrapper, animatedStyle, { bottom: bottom - 10 }]}
      >
        <View style={styles.toolTipTextWrapper}>
          <StyledText style={{ color: colors.common.white }}>
            A Shortcut ready for you!
          </StyledText>
        </View>
        <View style={styles.tipWrapper}>
          <Tip color={colors.common.black} size={8} tipPosition="down" />
        </View>
        <Pressable style={styles.iconTab} onPress={onPressShortcutTab} />
      </Animated.View>
    </View>
  );
};

export default ShortcutIntroduction;

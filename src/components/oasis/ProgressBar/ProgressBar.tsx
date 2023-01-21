import { useEffect } from 'react';
import { View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';

import styles from './styles';
import { colors } from '@foundation';

import { Props } from './types';

const ProgressBar = ({ progress, color = colors.lilacPurple }: Props) => {
  const progressAnimation = useSharedValue(0);

  const progressBarStyle = useAnimatedStyle(() => {
    const width = `${progressAnimation.value}%`;
    return {
      width,
      backgroundColor: color,
      opacity: progressAnimation.value === 0 ? 0 : 1,
    };
  });

  useEffect(() => {
    progressAnimation.value = withSpring(Math.min(progress, 100), {
      damping: 15,
    });
  }, [progress, progressAnimation]);

  return (
    <View style={styles.wrapper}>
      <View style={styles.emptyBar} />
      <Animated.View style={[styles.bar, progressBarStyle]} />
    </View>
  );
};

export default ProgressBar;

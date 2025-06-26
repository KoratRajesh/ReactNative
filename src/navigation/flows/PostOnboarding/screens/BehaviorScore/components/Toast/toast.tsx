import { LinearGradient } from 'expo-linear-gradient';
import { View, StyleProp } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors } from '@foundation';
import { StyledText } from '@components';
import GradientProgressRing from '../GradientProgressRing';
import FastImage, { ImageStyle } from '@d11/react-native-fast-image';
import { styles } from './styles';
import { useEffect, useCallback } from 'react';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  runOnJS,
  withSpring,
} from 'react-native-reanimated';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';

type BehaviorScoreToastProps = {
  title: string;
  localImage: number;
  remoteImage: string;
  progress: number;
  imageIconStyle?: StyleProp<ImageStyle>;
  onDismiss?: () => void;
  duration?: number;
};

const BehaviorScoreToast = ({
  title,
  localImage,
  remoteImage,
  progress,
  imageIconStyle,
  onDismiss,
  duration = 5000,
}: BehaviorScoreToastProps) => {
  const { top } = useSafeAreaInsets();

  const translateY = useSharedValue(-200);
  const opacity = useSharedValue(0);

  useEffect(() => {
    translateY.value = withSpring(0, { damping: 20, stiffness: 100 });
    opacity.value = withTiming(1, { duration: 300 });
  }, [opacity, translateY]);

  const handleDismiss = useCallback(() => {
    translateY.value = withTiming(-200, { duration: 300 });
    opacity.value = withTiming(0, { duration: 300 }, () => {
      if (onDismiss) {
        runOnJS(onDismiss)();
      }
    });
  }, [onDismiss, translateY, opacity]);

  useEffect(() => {
    const timer = setTimeout(() => {
      handleDismiss();
    }, duration);

    return () => clearTimeout(timer);
  }, [handleDismiss, duration]);

  const panGesture = Gesture.Pan()
    .onUpdate((event) => {
      if (event.translationY < 0) {
        translateY.value = event.translationY;
        opacity.value = Math.max(0, 1 + event.translationY / 100);
      }
    })
    .onEnd((event) => {
      if (event.translationY < -50 || event.velocityY < -500) {
        runOnJS(handleDismiss)();
      } else {
        translateY.value = withSpring(0);
        opacity.value = withTiming(1);
      }
    });

  const animatedStyle = useAnimatedStyle(() => {
    return {
      transform: [{ translateY: translateY.value }],
      opacity: opacity.value,
    };
  });

  return (
    <GestureDetector gesture={panGesture}>
      <Animated.View style={animatedStyle}>
        <LinearGradient
          locations={[0, 0.5635, 0.7628, 0.921, 1]}
          colors={[
            'rgba(0, 0, 0, 0.9)',
            'rgba(0, 0, 0, 0.8)',
            'rgba(0, 0, 0, 0.5)',
            'rgba(0, 0, 0, 0.1)',
            'rgba(0, 0, 0, 0)',
          ]}
        >
          <View style={[styles.outerContainer, { marginTop: top }]}>
            <View style={styles.toastContainer}>
              <View style={styles.progressRingContainer}>
                <LinearGradient
                  colors={['#03253A', '#093B5D']}
                  end={{ x: 0, y: 0 }}
                  start={{ x: 0, y: 1 }}
                  style={styles.gradientBackground}
                />

                <GradientProgressRing
                  color={colors.greenShades.gShadesGreen_1}
                  completePercent={progress}
                />

                <View style={styles.centerContent}>
                  {remoteImage ? (
                    <FastImage
                      resizeMode="contain"
                      source={{ uri: remoteImage }}
                      style={[styles.imageStyle, imageIconStyle]}
                    />
                  ) : localImage ? (
                    <FastImage
                      resizeMode="contain"
                      source={localImage}
                      style={[styles.imageStyle, imageIconStyle]}
                    />
                  ) : null}
                </View>
              </View>
              <StyledText style={styles.titleText} variant="b2-b">
                {title}
              </StyledText>
              <View style={styles.spacer} />
            </View>
          </View>
        </LinearGradient>
      </Animated.View>
    </GestureDetector>
  );
};

export default BehaviorScoreToast;

import { ReactNode, useEffect } from 'react';
import { View } from 'react-native';

import FastImage from 'react-native-fast-image';

import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';

import styles from './styles';

import type { AnimatedParticleProps, Props } from './types';

const MIN_ANIMATION_DURATION = 5000;
const MAX_ANIMATION_DURATION = 11000;

const PARTICLE_COUNT = 25;
const MIN_PARTICLE_SIZE = 20;
const MAX_PARTICLE_SIZE = 45;
const MAX_ROTATION_ANGLE = 30;

const ParticleBackground = ({
  children,
  height,
  particleImageSource,
  style,
  width,
  hasHorizontalMotion = false,
  minParticleSize = MIN_PARTICLE_SIZE,
  maxParticleSize = MAX_PARTICLE_SIZE,
  particleCount = PARTICLE_COUNT,
}: Props) => {
  const particles: ReactNode[] = [];
  for (let i = 0; i < particleCount; i++) {
    const size = Math.max(minParticleSize, Math.random() * maxParticleSize);

    particles.push(
      <AnimatedParticle
        key={i}
        hasHorizontalMotion={hasHorizontalMotion}
        imageSource={particleImageSource}
        size={size}
        xRange={width}
        yRange={height}
      />
    );
  }

  return (
    <View style={[styles.wrapper, style, { height, width }]}>
      {children}
      {particles}
    </View>
  );
};

const AnimatedParticle = ({
  hasHorizontalMotion,
  imageSource,
  size,
  xRange,
  yRange,
}: AnimatedParticleProps) => {
  const initialXOffset = Math.random() * xRange;

  const offsetX = useSharedValue(initialXOffset);
  const offsetY = useSharedValue(size);

  const rotationAngle = (Math.random() - 0.5) * 2 * MAX_ROTATION_ANGLE;
  const animatedStyles = useAnimatedStyle(() => {
    return {
      transform: [
        { translateX: offsetX.value },
        { translateY: offsetY.value },
        { rotate: `${rotationAngle}deg` },
      ],
    };
  });

  // useEffect drives the animation after the particle has rendered.
  useEffect(() => {
    const duration = Math.max(
      MIN_ANIMATION_DURATION,
      Math.random() * MAX_ANIMATION_DURATION
    );

    const delay =
      (MAX_ANIMATION_DURATION - MIN_ANIMATION_DURATION) * Math.random();

    // Negative rep count indicates that the animation will repeat forever.
    const REPS_COUNT = -1;
    offsetY.value = withRepeat(
      withDelay(delay, withTiming(-1 * (yRange + size), { duration })),
      REPS_COUNT
    );

    if (hasHorizontalMotion) {
      const finalXPos = xRange * Math.random();

      offsetX.value = withRepeat(
        withDelay(delay, withTiming(finalXPos, { duration })),
        REPS_COUNT
      );
    }
  }, [hasHorizontalMotion, offsetX, offsetY, size, xRange, yRange]);

  return (
    <Animated.View style={[styles.particle, animatedStyles]}>
      <FastImage
        resizeMode="contain"
        source={imageSource}
        style={{ height: size, width: size }}
      />
    </Animated.View>
  );
};

export default ParticleBackground;

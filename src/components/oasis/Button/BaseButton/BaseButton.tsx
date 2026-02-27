import { LinearGradient } from 'expo-linear-gradient';
import { ActivityIndicator, Pressable, View } from 'react-native';
import Animated, {
  interpolateColor,
  useAnimatedStyle,
  useDerivedValue,
} from 'react-native-reanimated';

import { AnimatedIconColorProvider } from '@providers';
import Show from '../../Show';
import StyledText from '../../StyledText';

import { useBouncyButtonAnimation, useDisabledAnimation } from '../shared';

import styles from './styles';

import { dimensions } from '@foundation';
import React from 'react';
import colorSchemes from './scheme';
import type { ButtonBackgroundProps, Props } from './types';

const BaseButton = ({
  icon,
  label,
  testID,
  onPress,
  isDisabled = false,
  isLoading = false,
  size = 'lg',
  variant = 'blue',
  iconPosition = 'left',
  textColor,
  paddingHorizontal,
  gap,
  ...props
}: Props) => {
  const { bounceAnimation, extrudeButton, flattenButton } =
    useBouncyButtonAnimation({ isDisabled });

  const disabledAnimation = useDisabledAnimation(isDisabled);

  const textVariant = size === 'sm' ? 'b1-m' : size === 'xs' ? 'b2-m' : 'h4';
  const colors = colorSchemes[variant];

  const contentWrapperStyle = useAnimatedStyle(() => {
    const bounceFactor = (1 - bounceAnimation.value) / 4;
    return {
      transform: [{ translateX: bounceFactor }, { translateY: bounceFactor }],
    };
  });

  const borderStyles = useAnimatedStyle(() => {
    const borderWidth = colors['borderWidth'];
    const borderColor = colors['borderColor'];
    const borderMap = {
      sm: dimensions[5],
      md: dimensions[4],
      lg: dimensions[4],
      xs: dimensions[4],
    };
    if (borderWidth === 0) return {};
    return {
      borderWidth,
      borderColor,
      borderRadius: borderMap[size],
    };
  });

  const animatedContentColor = useDerivedValue(() => {
    return interpolateColor(
      disabledAnimation.value,
      [0, 1],
      [colors['contentColor'], colors['disabledContentColor']]
    );
  });

  const labelStyle = {
    color: textColor
      ? textColor
      : isDisabled
      ? colors['disabledContentColor']
      : colors['contentColor'],
  };
  // TODO: Add design-accurate spinner
  const renderedIcon = isLoading ? (
    <ActivityIndicator
      color={colors[isDisabled ? 'disabledLoaderColor' : 'loaderColor']}
    />
  ) : (
    icon
  );

  return (
    <Pressable
      accessible
      accessibilityRole="button"
      disabled={isDisabled || isLoading}
      testID={testID}
      onPress={onPress}
      onPressIn={flattenButton}
      onPressOut={extrudeButton}
      {...props}
    >
      <ButtonBackground
        disabledColor={colors['disabledBackgroundColor']}
        gradientColors={colors['backgroundGradientColor']}
        isDisabled={isDisabled}
        size={size}
      >
        <Animated.View
          style={[
            styles.row,
            contentWrapperStyle,

            {
              flexDirection: iconPosition === 'left' ? 'row' : 'row-reverse',
              gap: gap ?? (size === 'xs' ? 4 : 8),
              paddingHorizontal: paddingHorizontal ?? (size === 'xs' ? 8 : 20),
            },
            borderStyles,
          ]}
        >
          <AnimatedIconColorProvider colorValue={animatedContentColor}>
            {renderedIcon}
          </AnimatedIconColorProvider>
          <StyledText style={labelStyle} variant={textVariant}>
            {label}
          </StyledText>
        </Animated.View>
      </ButtonBackground>
    </Pressable>
  );
};

const ButtonBackground = ({
  children,
  disabledColor,
  gradientColors,
  isDisabled,
  size,
}: ButtonBackgroundProps) => {
  const disabledWrapperStyle = { backgroundColor: disabledColor };

  return (
    <Show
      when={!isDisabled}
      fallback={
        <View style={[styles[`${size}Wrapper`], disabledWrapperStyle]}>
          {children}
        </View>
      }
    >
      <LinearGradient colors={gradientColors} style={styles[`${size}Wrapper`]}>
        {children}
      </LinearGradient>
    </Show>
  );
};

export default React.memo(BaseButton);

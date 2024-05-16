import { useEffect } from 'react';
import { ActivityIndicator, Pressable, View } from 'react-native';
import Animated, {
  interpolateColor,
  useDerivedValue,
  useSharedValue,
} from 'react-native-reanimated';

import Show from '../../Show';
import StyledText from '../../StyledText';

import {
  AnimatedShadowView,
  useBouncyButtonAnimation,
  useDisabledAnimation,
} from '../shared';
import useButtonStyleProps from './useButtonStyleProps';

import styles from './styles';
import colorSchemes from './colorSchemes';
import { borderRadii, colors } from '@foundation';

import type { ButtonBackgroundProps, Props } from './types';
import { LinearGradient } from 'expo-linear-gradient';
import { AnimatedIconColorProvider } from '@providers';

const FloatingButton = ({
  icon,
  label,
  testID,
  onPress,
  colorScheme = 'green',
  variant = 'default',
  colorVariant = 'solid',
  hasShadow = true,
  size = 'md',
  isLoading = false,
  isDisabled = false,
  ...props
}: Props) => {
  const buttonColors = colorSchemes[colorScheme];
  const borderColor = useSharedValue(buttonColors.borderColor);
  useEffect(() => {
    borderColor.value = buttonColors.borderColor;
  }, [borderColor, buttonColors.borderColor]);

  const { bounceAnimation, extrudeButton, flattenButton } =
    useBouncyButtonAnimation({ isDisabled: false });

  const { animatedBackgroundColor, animatedShadowOffset, contentWrapperStyle } =
    useButtonStyleProps({
      bounceAnimation,
      backgroundColor: buttonColors.defaultBackgroundColor,
      pressedBackgroundColor: buttonColors.pressedBackgroundColor,
      variant: colorVariant,
    });
  const renderedIcon = isLoading ? (
    <ActivityIndicator color={colors._newColors.common.white} />
  ) : (
    icon
  );

  const contentColor = colors._newColors.common.white;
  const disabledContentColor = colors.disabledContentColor;
  const disabledAnimation = useDisabledAnimation(isDisabled);
  const animatedContentColor = useDerivedValue(() => {
    return interpolateColor(
      disabledAnimation.value,
      [0, 1],
      [contentColor, disabledContentColor]
    );
  });
  return (
    <Pressable
      accessible
      accessibilityRole="button"
      testID={testID}
      onPress={onPress}
      onPressIn={flattenButton}
      onPressOut={extrudeButton}
      {...props}
    >
      {colorVariant === 'gradient' && !hasShadow ? (
        <ButtonBackground
          disabledColor={colors.blueB1}
          gradientColors={['#0D476E', '#042337'] as string[]}
          isDisabled={false}
          size={size}
        >
          <Animated.View
            style={{
              alignSelf: 'center',
              flex: 1,
              alignContent: 'center',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <AnimatedIconColorProvider colorValue={animatedContentColor}>
              {renderedIcon}
            </AnimatedIconColorProvider>
          </Animated.View>
        </ButtonBackground>
      ) : (
        <AnimatedShadowView
          backgroundColor={animatedBackgroundColor}
          borderColor={borderColor}
          borderRadius={borderRadii['sm']}
          shadowOffset={animatedShadowOffset}
          style={{
            ...styles.wrapper,
            ...(variant === 'default' ? styles.defaultWrapper : null),
          }}
        >
          <Animated.View style={[styles.innerWrapper, contentWrapperStyle]}>
            {icon}
            <Show when={!!label}>
              <StyledText variant="h4">{label}</StyledText>
            </Show>
          </Animated.View>
        </AnimatedShadowView>
      )}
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

export default FloatingButton;

import { useEffect } from 'react';
import { Pressable } from 'react-native';
import Animated, { useSharedValue } from 'react-native-reanimated';

import Show from '../../Show';
import StyledText from '../../StyledText';

import { AnimatedShadowView, useBouncyButtonAnimation } from '../shared';
import useButtonStyleProps from './useButtonStyleProps';

import styles from './styles';
import colorSchemes from './colorSchemes';
import { borderRadii } from '@foundation';

import type { Props } from './types';

const FloatingButton = ({
  icon,
  label,
  testID,
  onPress,
  colorScheme = 'green',
  variant = 'default',
  colorVariant = 'solid',
  hasShadow = true,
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
      {!hasShadow ? (
        <Animated.View style={[styles.innerWrapper, contentWrapperStyle]}>
          {icon}
          <Show when={!!label}>
            <StyledText variant="h4">{label}</StyledText>
          </Show>
        </Animated.View>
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

export default FloatingButton;

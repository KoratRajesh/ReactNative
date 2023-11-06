import { useEffect } from 'react';
import { Pressable } from 'react-native';
import Animated, { useSharedValue } from 'react-native-reanimated';

import { AnimatedShadowView, useBouncyButtonAnimation } from '../Button/shared';
import variants from './variant';
import { borderRadii } from '@foundation';

import type { Props } from './types';
import useButtonStyleProps from '../Button/FloatingButton/useButtonStyleProps';
import styles from './styles';

const FloatingButton = ({
  icon,
  onPress,
  variant = 'default',
  ...props
}: Props) => {
  const buttonColors = variants[variant];
  const borderColor = useSharedValue(buttonColors.borderColor);
  useEffect(() => {
    borderColor.value = buttonColors.borderColor;
  }, [borderColor, buttonColors.borderColor]);

  const { bounceAnimation, extrudeButton, flattenButton } =
    useBouncyButtonAnimation({ isDisabled: false });

  const { animatedBackgroundColor, animatedShadowOffset, contentWrapperStyle } =
    useButtonStyleProps({
      bounceAnimation,
      backgroundColor: buttonColors.backgroundColor,
      pressedBackgroundColor: buttonColors.backgroundColor,
      variant: 'solid',
    });

  return (
    <Pressable
      accessible
      accessibilityRole="button"
      onPress={onPress}
      onPressIn={flattenButton}
      onPressOut={extrudeButton}
      {...props}
    >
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
        </Animated.View>
      </AnimatedShadowView>
    </Pressable>
  );
};

export default FloatingButton;

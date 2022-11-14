import { ActivityIndicator, Pressable } from 'react-native';

import { Stack } from '@components/Stack';
import { AnimatedStyledText } from '@components/StyledText';
import { AnimatedShadowView } from './components';

import { useBouncyButtonAnimation, useButtonStyleProps } from './hooks';

import styles from './styles';
import { borderRadii, colors, dimensions } from '@foundation';

import { Props } from './types';
import Animated from 'react-native-reanimated';

const DEFAULT_BACKGROUND_COLOR = colors.flashWhite;
const DEFAULT_DISABLED_BACKGROUND_COLOR = colors.flashWhiteExtraLight;
const DEFAULT_PRESSED_BACKGROUND_COLOR = colors.white;

// TODO: Add support for icon fonts.
const BaseButton = ({
  backgroundColor,
  disabledBackgroundColor,
  icon,
  label,
  pressedBackgroundColor,
  contentColor = colors.vampireBlack,
  isDisabled = false,
  isLoading = false,
  size = 'lg',
  onPress,
  ...props
}: Props) => {
  const { bounceAnimation, extrudeButton, flattenButton } =
    useBouncyButtonAnimation({ isDisabled });

  const releaseButton = () => {
    extrudeButton();
    if (onPress) {
      onPress();
    }
  };

  const appliedBackgroundColor = backgroundColor ?? DEFAULT_BACKGROUND_COLOR;
  const appliedDisabledBackgroundColor =
    disabledBackgroundColor ?? DEFAULT_DISABLED_BACKGROUND_COLOR;
  const appliedPressedBackgroundColor =
    pressedBackgroundColor ?? DEFAULT_PRESSED_BACKGROUND_COLOR;

  const borderRadius = size === 'sm' ? borderRadii.sm : borderRadii.md;
  const { animatedTextStyle, contentWrapperStyle, shadowViewProps } =
    useButtonStyleProps({
      bounceAnimation,
      contentColor,
      isDisabled,
      size,
      backgroundColor: appliedBackgroundColor,
      disabledBackgroundColor: appliedDisabledBackgroundColor,
      pressedBackgroundColor: appliedPressedBackgroundColor,
    });

  return (
    <Pressable
      accessible
      accessibilityRole="button"
      disabled={isDisabled || isLoading}
      style={styles[`${size}Wrapper`]}
      onPressIn={flattenButton}
      onPressOut={releaseButton}
      {...props}
    >
      <AnimatedShadowView
        borderRadius={borderRadius}
        style={styles[`${size}ShadowView`]}
        {...shadowViewProps}
      >
        {/* Button contents */}
        {/* TODO: Add spinner */}
        <Animated.View style={contentWrapperStyle}>
          <Stack direction="row" gap={dimensions[2]} style={styles.stack}>
            {isLoading ? <ActivityIndicator color={contentColor} /> : icon}
            <AnimatedStyledText style={animatedTextStyle} variant="h4">
              {label}
            </AnimatedStyledText>
          </Stack>
        </Animated.View>
      </AnimatedShadowView>
    </Pressable>
  );
};

export { BaseButton };

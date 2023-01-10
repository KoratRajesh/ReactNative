import { ActivityIndicator, Pressable } from 'react-native';
import Animated from 'react-native-reanimated';

import { Stack } from '../../Stack';
import { AnimatedStyledText } from '../../StyledText';
import { AnimatedShadowView } from '../shared/components';

import { AnimatedIconColorProvider } from '@providers';

import { useBouncyButtonAnimation } from '../shared/hooks';
import { useButtonStyleProps } from './useButtonStyleProps';

import styles from './styles';
import { borderRadii, colors, dimensions } from '@foundation';

import { Props } from './types';

const DEFAULT_BACKGROUND_COLOR = colors.flashWhite;
const DEFAULT_DISABLED_BACKGROUND_COLOR = colors.flashWhiteExtraLight;
const DEFAULT_PRESSED_BACKGROUND_COLOR = colors.white;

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
  const {
    animatedContentColor,
    animatedTextStyle,
    contentWrapperStyle,
    shadowViewProps,
  } = useButtonStyleProps({
    bounceAnimation,
    contentColor,
    isDisabled,
    size,
    backgroundColor: appliedBackgroundColor,
    disabledBackgroundColor: appliedDisabledBackgroundColor,
    pressedBackgroundColor: appliedPressedBackgroundColor,
  });

  // TODO: Add design-accurate spinner
  const renderedIcon = isLoading ? (
    <ActivityIndicator color={contentColor} />
  ) : (
    icon
  );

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
        <Animated.View style={contentWrapperStyle}>
          <AnimatedIconColorProvider colorValue={animatedContentColor}>
            <Stack direction="row" gap={dimensions[2]} style={styles.stack}>
              {renderedIcon}
              <AnimatedStyledText style={animatedTextStyle} variant="h4">
                {label}
              </AnimatedStyledText>
            </Stack>
          </AnimatedIconColorProvider>
        </Animated.View>
      </AnimatedShadowView>
    </Pressable>
  );
};

export { BaseButton };

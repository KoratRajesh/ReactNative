import { ActivityIndicator, Pressable } from 'react-native';
import Animated from 'react-native-reanimated';

import Stack from '../../Stack';
import { AnimatedStyledText } from '../../StyledText';
import { AnimatedShadowView } from '../shared';

import { AnimatedIconColorProvider } from '@providers';

import { useBouncyButtonAnimation } from '../shared/hooks';
import useButtonStyleProps from './useButtonStyleProps';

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
  testID,
  onPress,
  contentColor = colors.vampireBlack,
  isDisabled = false,
  isLoading = false,
  size = 'lg',
  ...props
}: Props) => {
  const { bounceAnimation, extrudeButton, flattenButton } =
    useBouncyButtonAnimation({ isDisabled });

  const appliedBackgroundColor = backgroundColor ?? DEFAULT_BACKGROUND_COLOR;
  const appliedDisabledBackgroundColor =
    disabledBackgroundColor ?? DEFAULT_DISABLED_BACKGROUND_COLOR;
  const appliedPressedBackgroundColor =
    pressedBackgroundColor ?? DEFAULT_PRESSED_BACKGROUND_COLOR;

  let borderRadius: number = borderRadii['md'];
  switch (size) {
    case 'md':
      borderRadius = borderRadii['sm'];
      break;
    case 'sm':
      borderRadius = borderRadii['lg'];
      break;
  }

  const {
    animatedBackgroundColor,
    animatedBorderColor,
    animatedContentColor,
    animatedShadowOffset,
    animatedTextStyle,
    contentWrapperStyle,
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

  const textVariant = size === 'sm' ? 'b1-m' : 'h4';

  return (
    <Pressable
      accessible
      accessibilityRole="button"
      disabled={isDisabled || isLoading}
      style={styles[`${size}Wrapper`]}
      testID={testID}
      onPress={onPress}
      onPressIn={flattenButton}
      onPressOut={extrudeButton}
      {...props}
    >
      <AnimatedShadowView
        backgroundColor={animatedBackgroundColor}
        borderColor={animatedBorderColor}
        borderRadius={borderRadius}
        shadowOffset={animatedShadowOffset}
        style={styles[`${size}ShadowView`]}
      >
        {/* Button contents */}
        <Animated.View style={contentWrapperStyle}>
          <AnimatedIconColorProvider colorValue={animatedContentColor}>
            <Stack direction="row" gap={dimensions[2]} style={styles.stack}>
              {renderedIcon}
              <AnimatedStyledText
                style={animatedTextStyle}
                variant={textVariant}
              >
                {label}
              </AnimatedStyledText>
            </Stack>
          </AnimatedIconColorProvider>
        </Animated.View>
      </AnimatedShadowView>
    </Pressable>
  );
};

export default BaseButton;

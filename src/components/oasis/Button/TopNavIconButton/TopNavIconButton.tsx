import { ActivityIndicator, Pressable } from 'react-native';
import { borderRadii, dimensions } from '@foundation';

import Animated from 'react-native-reanimated';
import { AnimatedIconColorProvider } from '@providers';
import { AnimatedShadowView } from '../shared/components';
import type { Props } from './types';
import colorSchemes from './colorSchemes';
import styles from './styles';
import { useBouncyButtonAnimation } from '../shared/hooks';
import useButtonStyleProps from './useButtonStyleProps';

// TODO: Add story for this component.
const IconButton = ({
  icon,
  testID,
  onPress,
  colorScheme = 'white',
  isDisabled = false,
  isLoading = false,
  size = 'md',
  showShadow = true,
  withBackground = false,
  hideBorder = false,
  bgColor,
  pressedBg,
  hitSlop = {
    top: dimensions[0.5],
    bottom: dimensions[0.5],
    left: dimensions[0.5],
    right: dimensions[0.5],
  },
  ...props
}: Props) => {
  const colors = colorSchemes[colorScheme];

  const { bounceAnimation, extrudeButton, flattenButton } =
    useBouncyButtonAnimation({ isDisabled });

  const {
    animatedBackgroundColor,
    animatedBorderColor,
    animatedContentColor,
    animatedShadowOffset,
    contentWrapperStyle,
  } = useButtonStyleProps({
    bounceAnimation,
    isDisabled,
    size,
    showShadow,
    contentColor: colors.contentColor,
    backgroundColor: bgColor || colors.backgroundColor,
    disabledBackgroundColor: colors.disabledBackgroundColor,
    pressedBackgroundColor: pressedBg || colors.pressedBackgroundColor,
  });

  // TODO: Add design-accurate spinner
  const renderedIcon = isLoading ? (
    <ActivityIndicator color={colors.contentColor} />
  ) : (
    icon
  );
  const disabledStyles = {
    borderColor: colors.disabledBorderColor,
  };

  return (
    <Pressable
      accessible
      accessibilityRole="button"
      disabled={isDisabled || isLoading}
      hitSlop={hitSlop}
      testID={testID}
      style={[
        styles.wrapper,
        withBackground ? styles[`${size}Wrapper`] : styles[`${size}Normal`],
        isDisabled ? disabledStyles : null,
        hideBorder && { borderWidth: 0 },
      ]}
      onPress={onPress}
      onPressIn={flattenButton}
      onPressOut={extrudeButton}
      {...props}
    >
      {withBackground ? (
        <AnimatedShadowView
          backgroundColor={animatedBackgroundColor}
          borderColor={animatedBorderColor}
          borderRadius={borderRadii.full}
          shadowOffset={animatedShadowOffset}
          style={styles[`${size}ShadowView`]}
        >
          {/* Button contents */}
          <Animated.View style={contentWrapperStyle}>
            <AnimatedIconColorProvider colorValue={animatedContentColor}>
              {renderedIcon}
            </AnimatedIconColorProvider>
          </Animated.View>
        </AnimatedShadowView>
      ) : (
        renderedIcon
      )}
    </Pressable>
  );
};

export default IconButton;

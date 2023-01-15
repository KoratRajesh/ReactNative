import { ActivityIndicator, Pressable } from 'react-native';
import Animated from 'react-native-reanimated';

import { AnimatedShadowView } from '../shared/components';

import { AnimatedIconColorProvider } from '@providers';

import { useBouncyButtonAnimation } from '../shared/hooks';
import { useButtonStyleProps } from './useButtonStyleProps';

import styles from './styles';
import { borderRadii } from '@foundation';
import { colorSchemes } from './colorSchemes';

import { Props } from './types';

// TODO: Add story for this component.
const IconButton = ({
  icon,
  onPress,
  colorScheme = 'white',
  isDisabled = false,
  isLoading = false,
  size = 'lg',
  ...props
}: Props) => {
  const colors = colorSchemes[colorScheme];

  const { bounceAnimation, extrudeButton, flattenButton } =
    useBouncyButtonAnimation({ isDisabled });

  const releaseButton = () => {
    extrudeButton();
    if (onPress) {
      onPress();
    }
  };

  const { animatedContentColor, contentWrapperStyle, shadowViewProps } =
    useButtonStyleProps({
      bounceAnimation,
      isDisabled,
      size,
      contentColor: colors.contentColor,
      backgroundColor: colors.backgroundColor,
      disabledBackgroundColor: colors.disabledBackgroundColor,
      pressedBackgroundColor: colors.pressedBackgroundColor,
    });

  // TODO: Add design-accurate spinner
  const renderedIcon = isLoading ? (
    <ActivityIndicator color={colors.contentColor} />
  ) : (
    icon
  );

  return (
    <Pressable
      accessible
      accessibilityRole="button"
      disabled={isDisabled || isLoading}
      style={[styles.wrapper, styles[`${size}Wrapper`]]}
      onPressIn={flattenButton}
      onPressOut={releaseButton}
      {...props}
    >
      <AnimatedShadowView
        borderRadius={borderRadii.full}
        style={styles.shadowView}
        {...shadowViewProps}
      >
        {/* Button contents */}
        <Animated.View style={contentWrapperStyle}>
          <AnimatedIconColorProvider colorValue={animatedContentColor}>
            {renderedIcon}
          </AnimatedIconColorProvider>
        </Animated.View>
      </AnimatedShadowView>
    </Pressable>
  );
};

export { IconButton };

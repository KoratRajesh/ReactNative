import { ActivityIndicator, Pressable, View } from 'react-native';
import Animated from 'react-native-reanimated';

import { AnimatedShadowView } from '../shared/components';

import { AnimatedIconColorProvider } from '@providers';

import { useBouncyButtonAnimation } from '../shared/hooks';

import styles from './styles';
import colorSchemes from './colorSchemes';
import { borderRadii } from '@foundation';

import type { Props } from './types';
import useButtonStyleProps from './useButtonStyleProps';
import { StyledText } from '@components';

const PrimaryButton = ({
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
  showShadow,
  ...props
}: Props) => {
  const { bounceAnimation, extrudeButton, flattenButton } =
    useBouncyButtonAnimation({ isDisabled });

  const colors = colorSchemes[variant];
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
    backgroundColor: colors.backgroundColor,
    disabledBackgroundColor: colors.disabledBackgroundColor,
    pressedBackgroundColor: colors.pressedBackgroundColor,
  });

  // TODO: Add design-accurate spinner
  const renderedIcon = isLoading ? (
    <ActivityIndicator
      color={colors[isDisabled ? 'disabledLoaderColor' : 'loaderColor']}
    />
  ) : (
    icon
  );

  const disabledStyles = {
    borderColor: colors.disabledBorderColor,
  };

  const textVariant = size === 'sm' ? 'b1-m' : size === 'xs' ? 'b2-m' : 'h4';
  const labelStyle = {
    color: textColor
      ? textColor
      : isDisabled
      ? colors['disabledContentColor']
      : colors['contentColor'],
  };
  const borderMap = {
    sm: borderRadii.lg,
    md: borderRadii.md,
    lg: borderRadii.md,
    xs: borderRadii.md,
  };

  return (
    <Pressable
      accessible
      accessibilityRole="button"
      disabled={isDisabled || isLoading}
      testID={testID}
      style={[
        styles.wrapper,
        styles[`${size}Wrapper`],
        isDisabled ? disabledStyles : null,
      ]}
      onPress={onPress}
      onPressIn={flattenButton}
      onPressOut={extrudeButton}
      {...props}
    >
      <AnimatedShadowView
        backgroundColor={animatedBackgroundColor}
        borderColor={animatedBorderColor}
        borderRadius={borderMap[size]}
        shadowOffset={animatedShadowOffset}
        style={styles[`${size}ShadowView`]}
      >
        {/* Button contents */}
        <Animated.View
          style={[
            styles.row,
            contentWrapperStyle,
            {
              flexDirection: iconPosition === 'left' ? 'row' : 'row-reverse',
              gap: size === 'xs' ? 4 : 8,
              paddingHorizontal: size === 'xs' ? 8 : 20,
            },
          ]}
        >
          <AnimatedIconColorProvider colorValue={animatedContentColor}>
            {renderedIcon ?? <View />}
          </AnimatedIconColorProvider>
          <StyledText style={labelStyle} variant={textVariant}>
            {label}
          </StyledText>
        </Animated.View>
      </AnimatedShadowView>
    </Pressable>
  );
};

export default PrimaryButton;

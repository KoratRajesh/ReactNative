import { ActivityIndicator, Pressable } from 'react-native';
import { Show, StyledText } from '@components';
import { borderRadii, borderWidths } from '@foundation';

import Animated from 'react-native-reanimated';
import { AnimatedIconColorProvider } from '@providers';
import { AnimatedShadowView } from '../shared/components';
import type { Props } from './types';
import colorSchemes from './colorSchemes';
import styles from './styles';
import { useBouncyButtonAnimation } from '../shared/hooks';
import useButtonStyleProps from './useButtonStyleProps';

const PrimaryButton = ({
  icon,
  label,
  testID,
  onPress,
  isDisabled = false,
  isLoading = false,
  size = 'xl',
  variant = 'blue',
  iconPosition = 'left',
  textColor,
  borderWidth,
  customChild,
  style = {},
  wrapperStyle,
  borderRadius,
  noShadow = false,
  _labelStyle,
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
    showShadow: !isDisabled && !noShadow,
    contentColor: colors.contentColor,
    backgroundColor: colors.backgroundColor,
    disabledBackgroundColor: colors.disabledBackgroundColor,
    pressedBackgroundColor: colors.pressedBackgroundColor,
  });

  // TODO: Add design-accurate spinner
  const renderedIcon = isLoading ? (
    <ActivityIndicator
      color={isDisabled ? colors.disabledLoaderColor : colors.loaderColor}
    />
  ) : (
    icon
  );

  const textVariant =
    size === 'sm'
      ? 'b2-m'
      : size === 'md' ||
        size === 'm2' ||
        size === 'mdStreach' ||
        size === 'mdLgStreach'
      ? 'b1-m'
      : 'h4';
  const labelStyle = {
    ...(_labelStyle || {}),
    color: textColor
      ? textColor
      : isDisabled
      ? colors.disabledContentColor
      : colors.contentColor,
  };
  const borderMap = {
    xl: borderRadii.md,
    lg: borderRadii.md,
    lgStreach: borderRadii.lg,
    mdLgStreach: borderRadii['3xl'], //height is 48
    md: 18, //height is 36
    mdStreach: 18, //height is 36
    m2: 16, //height is 28
    sm: 12, //height is 24
  };

  const borderWidthMap = {
    xl: 0,
    lg: 0,
    lgStreach: borderWidth ?? borderWidths.normal,
    mdLgStreach: borderWidth ?? borderWidths.normal,
    m2: borderWidth ?? borderWidths.normal,
    md: borderWidth ?? borderWidths.normal,
    mdStreach: borderWidth ?? borderWidths.normal,
    sm: borderWidth ?? borderWidths.normal,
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
        { borderWidth: borderWidthMap[size] },
        wrapperStyle || {},
      ]}
      onPress={onPress}
      onPressIn={flattenButton}
      onPressOut={extrudeButton}
      {...props}
    >
      <AnimatedShadowView
        backgroundColor={animatedBackgroundColor}
        borderColor={animatedBorderColor}
        shadowOffset={animatedShadowOffset}
        showShadow={!noShadow}
        style={styles[`${size}ShadowView`]}
        borderRadius={
          isDisabled && size === 'm2' ? 0 : borderRadius ?? borderMap[size]
        }
      >
        {/* Button contents */}
        <Animated.View
          style={[
            styles.row,
            contentWrapperStyle,
            {
              flexDirection: iconPosition === 'left' ? 'row' : 'row-reverse',
              gap: size === 'sm' ? 4 : size === 'm2' ? 6 : 8,
              paddingHorizontal: size === 'm2' || size === 'mdStreach' ? 8 : 12,
            },
            style,
          ]}
        >
          <Show
            when={customChild !== undefined}
            fallback={
              <>
                {renderedIcon ?? (
                  <AnimatedIconColorProvider colorValue={animatedContentColor}>
                    {renderedIcon}
                  </AnimatedIconColorProvider>
                )}
                <StyledText style={labelStyle} variant={textVariant}>
                  {label}
                </StyledText>
              </>
            }
          >
            {customChild}
          </Show>
        </Animated.View>
      </AnimatedShadowView>
    </Pressable>
  );
};

export default PrimaryButton;

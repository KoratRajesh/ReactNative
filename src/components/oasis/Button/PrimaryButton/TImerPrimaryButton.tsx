import { ActivityIndicator, Pressable, View } from 'react-native';
import Animated, {
  Easing,
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

import { AnimatedShadowView } from '../shared/components';

import { AnimatedIconColorProvider } from '@providers';

import { useBouncyButtonAnimation } from '../shared/hooks';

import styles from './styles';
import colorSchemes from './colorSchemes';
import { borderRadii, borderWidths, colors } from '@foundation';

import type { Props } from './types';
import useButtonStyleProps from './useButtonStyleProps';
import { Show, StyledText } from '@components';
import { useEffect } from 'react';
import { convertBase100ToHex } from '@utils';

const TimerPrimaryButton = ({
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
  progressDuration = 0,
  onTick,
  onTimerEnd,
  ...props
}: Props) => {
  const { bounceAnimation, extrudeButton, flattenButton } =
    useBouncyButtonAnimation({ isDisabled });

  const colorss = colorSchemes[variant];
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
    showShadow: !isDisabled,
    contentColor: colorss.contentColor,
    backgroundColor: colorss.backgroundColor,
    disabledBackgroundColor: colorss.disabledBackgroundColor,
    pressedBackgroundColor: colorss.pressedBackgroundColor,
  });

  // TODO: Add design-accurate spinner
  const renderedIcon = isLoading ? (
    <ActivityIndicator
      color={isDisabled ? colorss.disabledLoaderColor : colorss.loaderColor}
    />
  ) : (
    icon
  );

  const textVariant =
    size === 'sm' ? 'b2-m' : size === 'md' || size === 'm2' ? 'b1-m' : 'h4';
  const labelStyle = {
    color: textColor
      ? textColor
      : isDisabled
      ? colorss.disabledContentColor
      : colorss.contentColor,
  };
  const borderMap = {
    xl: borderRadii.md,
    lg: borderRadii.md,
    md: 18, //height is 36
    m2: 16, //height is 28
    sm: 12, //height is 24
  };

  const borderWidthMap = {
    xl: 0,
    lg: 0,
    m2: borderWidth ?? borderWidths.normal,
    md: borderWidth ?? borderWidths.normal,
    sm: borderWidth ?? borderWidths.normal,
  };

  //LOGIC
  const progress = useSharedValue(1);
  const remaining = useSharedValue(progressDuration);
  useEffect(() => {
    progress.value = withTiming(
      0,
      {
        duration: progressDuration * 1000,
        easing: Easing.linear,
      },
      (finished) => {
        if (finished && onTimerEnd) runOnJS(onTimerEnd)();
      }
    );
    const interval = setInterval(() => {
      remaining.value -= 1;
      if (remaining.value >= 0 && onTick) {
        runOnJS(onTick)(Math.max(0, Math.round(remaining.value)));
      }
      if (remaining.value <= 0) clearInterval(interval);
    }, 1000);
    return () => clearInterval(interval);
  }, [onTick, onTimerEnd, progress, progressDuration, remaining]);

  const progressStyle = useAnimatedStyle(() => ({
    width: `${progress.value * 100}%`,
  }));
  //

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
        {progressDuration > 0 && (
          <View
            style={{
              position: 'absolute',
              left: 0,
              right: 0,
              top: 0,
              bottom: 0,
              borderRadius: borderMap[size],
              overflow: 'hidden',
            }}
          >
            <Animated.View
              style={[
                {
                  position: 'absolute',
                  left: 0,
                  right: 0,
                  top: 0,
                  bottom: 4,
                  backgroundColor: colors.common.white,
                  transformOrigin: 'left center',
                },
                progressStyle,
              ]}
            />
            <Animated.View
              style={[
                {
                  position: 'absolute',
                  left: 0,
                  right: 0,
                  height: 4,
                  bottom: 0,
                  backgroundColor:
                    colors.common.white + convertBase100ToHex(50),
                  transformOrigin: 'left center',
                },
                progressStyle,
              ]}
            />
          </View>
        )}

        {/* Button contents */}
        <Animated.View
          style={[
            styles.row,
            contentWrapperStyle,
            {
              flexDirection: iconPosition === 'left' ? 'row' : 'row-reverse',
              gap: size === 'sm' ? 4 : size === 'm2' ? 6 : 8,
              paddingHorizontal: size === 'm2' ? 8 : 12,
            },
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

export default TimerPrimaryButton;

import { ActivityIndicator, Pressable, View } from 'react-native';
import Animated, {
  interpolateColor,
  useAnimatedStyle,
  useDerivedValue,
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';

import { Show, StyledText } from '@components';
import { innerShadows, colors as systemColors } from '@foundation';
import { AnimatedIconColorProvider } from '@providers';

import { useBouncyButtonAnimation, useDisabledAnimation } from '../shared';

import styles from './styles';

import type { ButtonBackgroundProps, Props } from './types';
import colorSchemes from './scheme';

const BaseButton = ({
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
  ...props
}: Props) => {
  const { bounceAnimation, extrudeButton, flattenButton } =
    useBouncyButtonAnimation({ isDisabled });

  const disabledAnimation = useDisabledAnimation(isDisabled);

  const shadow = innerShadows[size === 'lg' ? 'md' : 'sm'];

  const textVariant =
    variant === 'outlined'
      ? 'b2-m'
      : size === 'sm'
      ? 'b1-m'
      : size === 'xs'
      ? 'b2-m'
      : size === 'md'
      ? 'b1-m'
      : 'h4';
  const colors = colorSchemes[variant];
  console.log({ textVariant });

  const contentWrapperStyle = useAnimatedStyle(() => {
    const bounceFactor = (1 - bounceAnimation.value) / 4;
    const isOutlinedButton = variant === 'outlined';
    const buttonWrapper = isOutlinedButton
      ? {
          borderColor: systemColors.steelBlue,
          borderRadius: 20,
          borderWidth: 1.2,
        }
      : {};
    return {
      transform: [
        { translateX: bounceFactor * shadow.x },
        { translateY: bounceFactor * shadow.y },
      ],
      ...buttonWrapper,
    };
  });

  const animatedContentColor = useDerivedValue(() => {
    return interpolateColor(
      disabledAnimation.value,
      [0, 1],
      [colors['contentColor'], colors['disabledContentColor']]
    );
  });

  const labelStyle = {
    color:
      textColor ?? isDisabled
        ? colors['disabledContentColor']
        : colors['contentColor'],
  };
  // TODO: Add design-accurate spinner
  const renderedIcon = isLoading ? (
    <ActivityIndicator color={colors['contentColor']} />
  ) : (
    icon
  );

  return (
    <Pressable
      accessible
      accessibilityRole="button"
      disabled={isDisabled || isLoading}
      testID={testID}
      onPress={onPress}
      onPressIn={flattenButton}
      onPressOut={extrudeButton}
      {...props}
    >
      <ButtonBackground
        disabledColor={colors['disabledBackgroundColor']}
        gradientColors={colors['backgroundGradientColor']}
        isDisabled={isDisabled}
        size={size}
      >
        <Animated.View
          style={[
            styles.row,
            contentWrapperStyle,
            {
              paddingHorizontal:
                variant === 'outlined'
                  ? 12
                  : size == 'sm' || size === 'xs'
                  ? 12
                  : 20,
              flexDirection: iconPosition === 'left' ? 'row' : 'row-reverse',
            },
          ]}
        >
          <AnimatedIconColorProvider colorValue={animatedContentColor}>
            {renderedIcon}
          </AnimatedIconColorProvider>
          <StyledText style={labelStyle} variant={textVariant}>
            {label}
          </StyledText>
        </Animated.View>
      </ButtonBackground>
    </Pressable>
  );
};

const ButtonBackground = ({
  children,
  disabledColor,
  gradientColors,
  isDisabled,
  size,
}: ButtonBackgroundProps) => {
  const disabledWrapperStyle = { backgroundColor: disabledColor };

  return (
    <Show
      when={!isDisabled}
      fallback={
        <View style={[styles[`${size}Wrapper`], disabledWrapperStyle]}>
          {children}
        </View>
      }
    >
      <LinearGradient colors={gradientColors} style={styles[`${size}Wrapper`]}>
        {children}
      </LinearGradient>
    </Show>
  );
};

export default BaseButton;

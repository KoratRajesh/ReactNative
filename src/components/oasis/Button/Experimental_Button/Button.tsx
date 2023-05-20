import { ActivityIndicator, Pressable, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { interpolateColor, useDerivedValue } from 'react-native-reanimated';

import Show from '../../Show';
import StyledText from '../../StyledText';

import { AnimatedIconColorProvider } from '@providers';

import { useDisabledAnimation } from '../shared';

import colorSchemes from './colorSchemes';
import styles from './styles';

import type { ButtonBackgroundProps, Props } from './types';

const Button = ({
  label,
  icon,
  onPress,
  testID,
  colorScheme = 'blue',
  isDisabled = false,
  isLoading = false,
}: Props) => {
  const colors = colorSchemes[colorScheme];

  const disabledAnimation = useDisabledAnimation(isDisabled);
  const animatedContentColor = useDerivedValue(() => {
    return interpolateColor(
      disabledAnimation.value,
      [0, 1],
      [colors['contentColor'], colors['disabledContentColor']]
    );
  });

  const labelStyle = {
    color: isDisabled ? colors['disabledContentColor'] : colors['contentColor'],
  };

  return (
    <Pressable
      disabled={isDisabled || isLoading}
      testID={testID}
      onPress={onPress}
    >
      <ButtonBackground
        disabledColor={colors['disabledBackgroundColor']}
        gradientColors={colors['backgroundGradientColor']}
        isDisabled={isDisabled}
      >
        <AnimatedIconColorProvider colorValue={animatedContentColor}>
          <Show
            fallback={icon as JSX.Element | null | undefined}
            when={isLoading}
          >
            <ActivityIndicator color={colors['contentColor']} />
          </Show>
        </AnimatedIconColorProvider>
        <StyledText style={labelStyle} variant="h4">
          {label}
        </StyledText>
      </ButtonBackground>
    </Pressable>
  );
};

const ButtonBackground = ({
  children,
  disabledColor,
  gradientColors,
  isDisabled,
}: ButtonBackgroundProps) => {
  const disabledWrapperStyle = { backgroundColor: disabledColor };

  return (
    <Show
      when={!isDisabled}
      fallback={
        <View style={[styles.wrapper, disabledWrapperStyle]}>{children}</View>
      }
    >
      <LinearGradient colors={gradientColors} style={styles.wrapper}>
        {children}
      </LinearGradient>
    </Show>
  );
};

export default Button;

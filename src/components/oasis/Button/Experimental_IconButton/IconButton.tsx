import { ActivityIndicator, Pressable } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSharedValue } from 'react-native-reanimated';

import Show from '../../Show';

import { AnimatedIconColorProvider } from '@providers';

import { colors } from '@foundation';
import styles from './styles';

import type { ButtonBackgroundProps, Props } from './types';

const BACKGROUND_GRADIENT = ['#0D476E', '#042337'];

const IconButton = ({
  icon,
  onPress,
  testID,
  variant = 'gradient',
  isDisabled = false,
  isLoading = false,
  disabledBackground,
}: Props) => {
  const animatedContentColor = useSharedValue(colors.white);

  return (
    <Pressable
      disabled={isDisabled || isLoading}
      testID={testID}
      onPress={onPress}
    >
      <ButtonBackground
        disabledBackground={disabledBackground}
        isDisabled={isDisabled}
        variant={variant}
      >
        <AnimatedIconColorProvider colorValue={animatedContentColor}>
          <Show
            fallback={icon as JSX.Element | null | undefined}
            when={isLoading}
          >
            <ActivityIndicator color={colors['contentColor']} />
          </Show>
        </AnimatedIconColorProvider>
      </ButtonBackground>
    </Pressable>
  );
};

const ButtonBackground = ({
  children,
  isDisabled,
  variant = 'gradient',
  disabledBackground = colors.dGray,
}: ButtonBackgroundProps) => {
  const isGradientButton = variant === 'gradient';
  const DISABLED_BACKGROUND_GRADIENT = [disabledBackground, disabledBackground];

  return (
    <Show when={isGradientButton}>
      <LinearGradient
        colors={isDisabled ? DISABLED_BACKGROUND_GRADIENT : BACKGROUND_GRADIENT}
        style={styles.wrapper}
      >
        {children}
      </LinearGradient>
    </Show>
  );
};

export default IconButton;

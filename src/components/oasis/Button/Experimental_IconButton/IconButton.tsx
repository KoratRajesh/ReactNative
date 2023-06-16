import { ActivityIndicator, Pressable } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSharedValue } from 'react-native-reanimated';

import Show from '../../Show';

import { AnimatedIconColorProvider } from '@providers';

import { colors } from '@foundation';
import styles from './styles';

import type { ButtonBackgroundProps, Props } from './types';

const BACKGROUND_GRADIENT = ['#0D476E', '#042337'];
const DISABLED_BACKGROUND_GRADIENT = [colors.dGray, colors.dGray];

const IconButton = ({
  icon,
  onPress,
  testID,
  variant = 'gradient',
  isDisabled = false,
  isLoading = false,
}: Props) => {
  const animatedContentColor = useSharedValue(colors.white);

  return (
    <Pressable
      disabled={isDisabled || isLoading}
      testID={testID}
      onPress={onPress}
    >
      <ButtonBackground isDisabled={isDisabled} variant={variant}>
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
}: ButtonBackgroundProps) => {
  const isGradientButton = variant === 'gradient';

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

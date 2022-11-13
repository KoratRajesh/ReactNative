import { Image, KeyboardAvoidingView, Platform } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

import styles from './styles';
import { colors } from '@foundation';

import { Props } from './types';

const DEFAULT_BACKGROUND_GRADIENT = [colors.cyan, colors.jordyBlue];

const ScreenFrame = ({
  bgSource,
  children,
  colors = DEFAULT_BACKGROUND_GRADIENT,
}: Props) => {
  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.wrapper}
    >
      <LinearGradient colors={colors} style={styles.container}>
        <Image
          resizeMode="repeat"
          source={bgSource}
          style={styles.background}
        />
        {children}
      </LinearGradient>
    </KeyboardAvoidingView>
  );
};

export { ScreenFrame };

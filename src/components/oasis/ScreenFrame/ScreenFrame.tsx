import { LinearGradient } from 'expo-linear-gradient';

import styles from './styles';

import type { Props } from './types';
import { Keyboard } from 'react-native';

// TODO: Extract into design tokens after finalizing UI.
const DEFAULT_BACKGROUND_GRADIENT = ['#CDE7F9', '#9FD2F4'];

const ScreenFrame = ({
  children,
  colors = DEFAULT_BACKGROUND_GRADIENT,
  shouldCloseKeyboard = true,
}: Props) => {
  const handleSetResponders = () => {
    if (shouldCloseKeyboard) {
      Keyboard.dismiss();
    }
    return false;
  };
  return (
    <LinearGradient
      colors={colors}
      style={styles.wrapper}
      onStartShouldSetResponder={handleSetResponders}
    >
      {children}
    </LinearGradient>
  );
};

export default ScreenFrame;

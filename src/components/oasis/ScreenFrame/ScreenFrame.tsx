import { LinearGradient } from 'expo-linear-gradient';
import type { ColorValue } from 'react-native';

import styles from './styles';

import { gradients } from '@foundation';
import { AnalyticsManager } from '@managers';
import { useEffect } from 'react';
import { Keyboard } from 'react-native';
import type { Props } from './types';

// TODO: Extract into design tokens after finalizing UI.
const DEFAULT_BACKGROUND_GRADIENT = gradients.primaryBlue as [
  ColorValue,
  ColorValue
];
const ScreenFrame = ({
  children,
  colors = DEFAULT_BACKGROUND_GRADIENT,
  shouldCloseKeyboard = true,
  screenName,
}: Props) => {
  const handleSetResponders = () => {
    if (shouldCloseKeyboard) {
      Keyboard.dismiss();
    }
    return false;
  };

  useEffect(() => {
    if (screenName) {
      AnalyticsManager.registerScreen(screenName);
    }
  }, [screenName]);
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

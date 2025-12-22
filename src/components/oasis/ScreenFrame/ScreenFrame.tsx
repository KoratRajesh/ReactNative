import { LinearGradient } from 'expo-linear-gradient';
import type { ColorValue } from 'react-native';

import styles from './styles';

import { gradients } from '@foundation';
import { AnalyticsManager } from '@managers';
import perf, { FirebasePerformanceTypes } from '@react-native-firebase/perf';
import { useEffect, useRef } from 'react';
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
  const screenTraceRef = useRef<FirebasePerformanceTypes.Trace | null>(null);

  const handleSetResponders = () => {
    if (shouldCloseKeyboard) {
      Keyboard.dismiss();
    }
    return false;
  };

  useEffect(() => {
    if (screenName) {
      AnalyticsManager.registerScreen(screenName);

      // Start Firebase Performance screen trace
      const startScreenTrace = async () => {
        try {
          const trace = perf().newTrace(`screen_${screenName}`);

          // Add user context attributes
          if (AnalyticsManager.userId) {
            trace.putAttribute('user_id', AnalyticsManager.userId);
          }

          if (AnalyticsManager.deviceKey) {
            trace.putAttribute('device_key', AnalyticsManager.deviceKey);
          }

          await trace.start();
          screenTraceRef.current = trace;
        } catch (error) {
          console.error('Failed to start screen trace:', error);
        }
      };

      startScreenTrace();

      // Stop trace when screen unmounts
      return () => {
        if (screenTraceRef.current) {
          screenTraceRef.current.stop().catch((error) => {
            console.error('Failed to stop screen trace:', error);
          });
        }
      };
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

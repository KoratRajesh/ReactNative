import { useEffect } from 'react';
import { useIsFocused } from '@react-navigation/native';
import { Platform } from 'react-native';
import * as ScreenCapture from 'expo-screen-capture';

const useScreenCapture = (shouldPrevent: boolean = true) => {
  const isFocused = useIsFocused();

  useEffect(() => {
    if (Platform.OS === 'ios') return;
    const activate = async () => {
      try {
        await ScreenCapture.preventScreenCaptureAsync();
      } catch (error) {
        console.error('Failed to prevent screen capture:', error);
      }
    };

    const deactivate = async () => {
      try {
        await ScreenCapture.allowScreenCaptureAsync();
      } catch (error) {
        console.error('Failed to allow screen capture:', error);
      }
    };

    if (isFocused && shouldPrevent) {
      activate();
    } else {
      deactivate();
    }

    // Clean up when the component unmounts or loses focus
    return () => {
      deactivate();
    };
  }, [isFocused, shouldPrevent]);
};

export default useScreenCapture;

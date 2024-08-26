import { useEffect } from 'react';
import * as ScreenCapture from 'expo-screen-capture';
import { useIsFocused } from '@react-navigation/native';

const useScreenCapture = () => {
  const isFocused = useIsFocused();

  useEffect(() => {
    const activate = async () => {
      await ScreenCapture.preventScreenCaptureAsync();
    };

    const deactivate = async () => {
      await ScreenCapture.allowScreenCaptureAsync();
    };

    if (isFocused) {
      activate();
    } else {
      deactivate();
    }

    // Clean up when the component unmounts or loses focus
    return () => {
      deactivate();
    };
  }, [isFocused]);
};

export default useScreenCapture;

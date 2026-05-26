import { useEffect } from 'react';
import { useIsFocused } from '@react-navigation/native';
import ScreenGuard from 'react-native-screenguard';

const useScreenCapture = (shouldPrevent: boolean = true) => {
  const isFocused = useIsFocused();

  useEffect(() => {
    const activate = () => {
      try {
        ScreenGuard.register({ backgroundColor: '#000000' });
      } catch (error) {
        console.error('Failed to prevent screen capture:', error);
      }
    };

    const deactivate = () => {
      try {
        ScreenGuard.unregister();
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

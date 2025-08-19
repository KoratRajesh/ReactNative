import { useEffect } from 'react';
import { useIsFocused } from '@react-navigation/native';
import ScreenGuard from 'react-native-screenguard';

const useScreenCapture = () => {
  const isFocused = useIsFocused();

  useEffect(() => {
    const activate = async () => {
      try {
        await ScreenGuard.register({
          backgroundColor: '#000000',
          timeAfterResume: 1000,
        });
      } catch (error) {
        console.error('Failed to prevent screenshots:', error);
      }
    };

    const deactivate = async () => {
      try {
        await ScreenGuard.unregister();
      } catch (error) {
        console.error('Failed to allow screenshots:', error);
      }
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

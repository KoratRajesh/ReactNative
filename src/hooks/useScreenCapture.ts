import { useEffect } from 'react';
import { useIsFocused } from '@react-navigation/native';
import {
  enableSecureView,
  disableSecureView,
} from 'react-native-screenshot-prevent';

const useScreenCapture = () => {
  const isFocused = useIsFocused();

  useEffect(() => {
    const activate = async () => {
      try {
        enableSecureView();
      } catch (error) {
        console.error('Failed to enable secure view:', error);
      }
    };

    const deactivate = async () => {
      try {
        disableSecureView();
      } catch (error) {
        console.error('Failed to disable secure view:', error);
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

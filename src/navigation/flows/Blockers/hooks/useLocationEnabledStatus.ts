import { useEffect, useState } from 'react';
import { AppState } from 'react-native';

import { LocationManager } from '@managers';

const useLocationEnabledStatus = () => {
  const [isEnabled, setIsEnabled] = useState(true);

  useEffect(() => {
    const updateLocationPreference = async () => {
      const status = await LocationManager.getPermissionStatus();
      setIsEnabled(status === 'GRANTED');
    };

    updateLocationPreference();
    const subscription = AppState.addEventListener('change', (status) => {
      if (status === 'active') {
        updateLocationPreference();
      }
    });

    return subscription.remove;
  }, []);

  const enableLocation = async ({
    onError,
    onSuccess,
  }: {
    onSuccess?: () => void;
    onError?: (error: Error) => void;
  } = {}) => {
    try {
      const status = await LocationManager.requestPermission();
      const isLocationEnabled = status === 'GRANTED';

      setIsEnabled(isLocationEnabled);
      if (isLocationEnabled && onSuccess) {
        onSuccess();
      }
    } catch (error) {
      if (onError) {
        onError(error);
      }
    }
  };

  return { isEnabled, enableLocation };
};

export default useLocationEnabledStatus;

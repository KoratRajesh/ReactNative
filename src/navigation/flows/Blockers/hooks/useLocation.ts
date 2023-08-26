import { useEffect, useState } from 'react';
import { AppState } from 'react-native';

import { useUserDetailsMutation, useUserDetailsQuery } from '@hooks';

import { LocationManager } from '@managers';
import { truncateDecimal } from '@utils';

const useLocation = () => {
  const [isEnabled, setIsEnabled] = useState(true);
  const { refetch } = useUserDetailsQuery();
  const [checkRouting, setCheckRouting] = useState(false);
  const { mutateAsync } = useUserDetailsMutation();
  useEffect(() => {
    const updateLocationPreference = async () => {
      const status = await LocationManager.getPermissionStatus();
      const isPermissionGranted = status === 'GRANTED';
      setIsEnabled(isPermissionGranted);

      if (isPermissionGranted) {
        const { latitude, longitude } = await LocationManager.getCoordinates();
        await mutateAsync({
          locationLat: truncateDecimal(latitude, 6),
          locationLon: truncateDecimal(longitude, 6),
        });
        await refetch();
        setCheckRouting(true);
      }
    };

    updateLocationPreference();
    const subscription = AppState.addEventListener('change', (status) => {
      if (status === 'active') {
        updateLocationPreference();
      }
    });

    return subscription.remove;
  }, [mutateAsync, refetch]);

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
      if (isLocationEnabled) {
        const { latitude, longitude } = await LocationManager.getCoordinates();
        await mutateAsync({
          locationLat: truncateDecimal(latitude, 6),
          locationLon: truncateDecimal(longitude, 6),
        });
        await refetch();
        setCheckRouting(true);
        if (onSuccess) {
          onSuccess();
        }
      }
    } catch (error) {
      if (onError) {
        onError(error);
      }
    }
  };

  return { isEnabled, enableLocation, checkRouting, setCheckRouting };
};

export default useLocation;

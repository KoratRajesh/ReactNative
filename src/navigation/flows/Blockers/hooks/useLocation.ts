import { useCallback, useEffect, useState } from 'react';
import { AppState } from 'react-native';

import { useUserDetailsMutation, useUserDetailsQuery } from '@hooks';

import { LocationManager } from '@managers';
import { truncateDecimal } from '@utils';
import { UserMoveRegion } from '@api/v2/users/profiles/types';

const useLocation = () => {
  const [isEnabled, setIsEnabled] = useState(true);
  const { refetch } = useUserDetailsQuery();
  const [checkRouting, setCheckRouting] = useState(false);
  const [userRegion, setUserRegion] = useState<UserMoveRegion>();
  const { mutateAsync } = useUserDetailsMutation();
  const updateLocationData = useCallback(async () => {
    const { latitude, longitude } = await LocationManager.getCoordinates();
    const { userMoveRegion } = await mutateAsync({
      locationLat: truncateDecimal(latitude, 6),
      locationLon: truncateDecimal(longitude, 6),
    });
    setUserRegion(userMoveRegion);
    return userMoveRegion;
  }, [mutateAsync]);

  useEffect(() => {
    const updateLocationPreference = async () => {
      const status = await LocationManager.getPermissionStatus();
      const isPermissionGranted = status === 'GRANTED';
      console.log(status);
      setIsEnabled(isPermissionGranted);

      if (isPermissionGranted) {
        await updateLocationData();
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
  }, [mutateAsync, refetch, updateLocationData]);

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

  return {
    isEnabled,
    enableLocation,
    checkRouting,
    setCheckRouting,
    userRegion,
  };
};

export default useLocation;

import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState } from 'react-native';

import { useUserDetailsMutation } from '@hooks';

import { LocationManager } from '@managers';
import { truncateDecimal } from '@utils';
import { UserMoveRegion } from '@api/v2/users/profiles/types';

const useLocation = () => {
  const [isEnabled, setIsEnabled] = useState(true);

  const [checkRouting, setCheckRouting] = useState(false);
  const [userRegion, setUserRegion] = useState<UserMoveRegion>();
  const appState = useRef(AppState.currentState);
  const sentLocation = useRef(false);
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
  const updateLocationPreference = useCallback(async () => {
    const status = await LocationManager.getPermissionStatus();
    const isPermissionGranted = status === 'GRANTED';
    console.log(status);
    setIsEnabled(isPermissionGranted);

    if (isPermissionGranted && !sentLocation.current) {
      sentLocation.current = true;
      console.log('sent location value', sentLocation.current);
      await updateLocationData();
      setCheckRouting(true);
    }
  }, [updateLocationData]);
  const appChangeState = useCallback(
    () => (status) => {
      if (
        appState.current.match(/inactive|background/) &&
        status === 'active'
      ) {
        appState.current = status;
        sentLocation.current = false;
        updateLocationPreference();
      }
    },
    [updateLocationPreference]
  );
  useEffect(() => {
    updateLocationPreference();
    console.log('useEffect called');
    const subscription = AppState.addEventListener('change', appChangeState);

    return () => {
      subscription.remove();
    };
  }, [
    appChangeState,
    mutateAsync,
    updateLocationData,
    updateLocationPreference,
  ]);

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
        const { userMoveRegion } = await mutateAsync({
          locationLat: truncateDecimal(latitude, 6),
          locationLon: truncateDecimal(longitude, 6),
        });
        setUserRegion(userMoveRegion);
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

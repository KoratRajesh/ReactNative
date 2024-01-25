import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState } from 'react-native';

import { useUserDetailsMutation } from '@hooks';

import { LocationManager } from '@managers';
import { getCoordinateDistance, truncateDecimal } from '@utils';
import { UserMoveRegion } from '@api/v2/users/profiles/types';
import { primitiveStorage, UserInfoStorageKeys } from '@storage';

const useLocation = () => {
  const [isEnabled, setIsEnabled] = useState(true);

  const [checkRouting, setCheckRouting] = useState(false);
  const [userRegion, setUserRegion] = useState<UserMoveRegion>();
  const appState = useRef(AppState.currentState);

  const { mutateAsync } = useUserDetailsMutation();
  const updateLocationData = useCallback(async () => {
    const { latitude, longitude } = await LocationManager.getCoordinates();
    const oldLatitude = primitiveStorage.getNumber(
      UserInfoStorageKeys.LocationLat
    );
    const oldLongitude = primitiveStorage.getNumber(
      UserInfoStorageKeys.LocationLon
    );
    if (oldLatitude && oldLongitude) {
      const calculatedDistance = getCoordinateDistance(
        latitude,
        longitude,
        oldLatitude,
        oldLongitude
      );

      if (calculatedDistance > 5) {
        primitiveStorage.set(UserInfoStorageKeys.LocationLat, latitude);
        primitiveStorage.set(UserInfoStorageKeys.LocationLon, longitude);
        const { userMoveRegion } = await mutateAsync({
          locationLat: truncateDecimal(latitude, 6),
          locationLon: truncateDecimal(longitude, 6),
        });
        setUserRegion(userMoveRegion);
        return userMoveRegion;
      }
    } else {
      const { userMoveRegion } = await mutateAsync({
        locationLat: truncateDecimal(latitude, 6),
        locationLon: truncateDecimal(longitude, 6),
      });
      primitiveStorage.set(UserInfoStorageKeys.LocationLat, latitude);
      primitiveStorage.set(UserInfoStorageKeys.LocationLon, longitude);
      setUserRegion(userMoveRegion);
      return userMoveRegion;
    }
  }, [mutateAsync]);
  const updateLocationPreference = useCallback(async () => {
    const status = await LocationManager.getPermissionStatus();
    const isPermissionGranted = status === 'GRANTED';

    setIsEnabled(isPermissionGranted);

    if (isPermissionGranted) {
      await updateLocationData();
      setCheckRouting(true);
    }
  }, [updateLocationData]);

  useEffect(() => {
    updateLocationPreference();
    const subscription = AppState.addEventListener('change', (status) => {
      if (
        appState.current.match(/inactive|background/) &&
        status === 'active'
      ) {
        updateLocationPreference();
      }
      appState.current = status;
    });

    return subscription.remove;
  }, [mutateAsync, updateLocationData, updateLocationPreference]);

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
        primitiveStorage.set(UserInfoStorageKeys.LocationLat, latitude);
        primitiveStorage.set(UserInfoStorageKeys.LocationLon, longitude);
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

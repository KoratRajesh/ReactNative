import * as Location from 'expo-location';

import {
  LocationData,
  LocationPromptMeta,
  UserMoveRegion,
} from '@api/v3/users/types';
import { UserInfoStorageKeys, primitiveStorage } from '@storage';
import { getCoordinateDistance, truncateDecimal } from '@utils';
import { useCallback, useEffect, useRef, useState } from 'react';

import { AppState } from 'react-native';
import { LocationManager } from '@managers';
import { useLocationDataMutation } from '@hooks';

const useLocation = () => {
  const [isEnabled, setIsEnabled] = useState(true);
  const [isDeviceGpsOn, setIsDeviceGpsOn] = useState(true);

  const [checkRouting, setCheckRouting] = useState(false);
  const [userRegion, setUserRegion] = useState<UserMoveRegion>();
  const [locationPromptMeta, setLocationPromptMeta] =
    useState<LocationPromptMeta>();
  const appState = useRef(AppState.currentState);

  const { mutateAsync } = useLocationDataMutation({});
  const updateLocationData = useCallback(async () => {
    const { latitude, longitude, mocked } =
      await LocationManager.getCoordinates();
    const fireLocationMutation = async () => {
      if (latitude == 0) {
        return;
      }
      const { userMovesRegion, locationPromptMeta } = (await mutateAsync({
        payload: {
          location_lat: truncateDecimal(latitude, 6),
          location_lon: truncateDecimal(longitude, 6),
          is_onboarding: false,
          is_location_mocked: mocked ?? false,
        },
      })) as LocationData;
      setUserRegion(userMovesRegion);
      setLocationPromptMeta(locationPromptMeta);
      return { userMovesRegion, locationPromptMeta };
    };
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
        const userMovesRegion = await fireLocationMutation();
        return userMovesRegion;
      }
    } else {
      const userMovesRegion = await fireLocationMutation();

      primitiveStorage.set(UserInfoStorageKeys.LocationLat, latitude);
      primitiveStorage.set(UserInfoStorageKeys.LocationLon, longitude);
      return userMovesRegion;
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

  const checkDeviceLocationEnabled = async () => {
    const status = await Location.hasServicesEnabledAsync(); //await DeviceInfo.isLocationEnabled();
    setIsDeviceGpsOn(status);
  };

  useEffect(() => {
    updateLocationPreference();
    checkDeviceLocationEnabled();
    const subscription = AppState.addEventListener('change', (status) => {
      if (
        appState.current.match(/inactive|background/) &&
        status === 'active'
      ) {
        updateLocationPreference();
        checkDeviceLocationEnabled();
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
        const { latitude, longitude, mocked } =
          await LocationManager.getCoordinates();
        if (latitude == 0) {
          return;
        }
        const { userMovesRegion, locationPromptMeta } = (await mutateAsync({
          payload: {
            location_lat: truncateDecimal(latitude, 6),
            location_lon: truncateDecimal(longitude, 6),
            is_onboarding: false,
            is_location_mocked: mocked ?? false,
          },
        })) as LocationData;
        primitiveStorage.set(UserInfoStorageKeys.LocationLat, latitude);
        primitiveStorage.set(UserInfoStorageKeys.LocationLon, longitude);
        setUserRegion(userMovesRegion);
        setLocationPromptMeta(locationPromptMeta);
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
    locationPromptMeta,
    isDeviceGpsOn,
  };
};

export default useLocation;

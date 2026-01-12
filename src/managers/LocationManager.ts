import * as Location from 'expo-location';

import { Alert, Linking, Platform } from 'react-native';
import { EventEnum, PermissionManager } from './types';

import AnalyticsManager from './AnalyticsManager';

interface LocationPermissionManager extends PermissionManager {
  getCoordinates: () => Promise<
    Location.LocationObjectCoords & { mocked?: boolean }
  >;
}

const LocationManager: LocationPermissionManager = {
  getPermissionStatus: async () => {
    const { status, canAskAgain } =
      await Location.getForegroundPermissionsAsync();

    if (status !== Location.PermissionStatus.GRANTED && canAskAgain) {
      return 'NOT_PROMPTED';
    }

    switch (status) {
      case Location.PermissionStatus.GRANTED:
        return 'GRANTED';
      case Location.PermissionStatus.DENIED:
        return 'DENIED';
      default:
        return 'NOT_PROMPTED';
    }
  },

  requestPermission: async () => {
    // Check the current status of notification permission.
    const { status, canAskAgain } =
      await Location.getForegroundPermissionsAsync();
    if (status === Location.PermissionStatus.GRANTED) {
      return 'GRANTED';
    }
    /**
     * Open phone's "Settings" app if permission is denied. Otherwise, open
     * permissions modal/dialog.
     */
    if (status === Location.PermissionStatus.DENIED && !canAskAgain) {
      if (Platform.OS === 'ios') {
        Alert.alert(
          'Location permission required',
          'This is to ensure that you get matches nearby and have a good experience',
          [
            {
              style: 'default',
              text: 'Open Settings',
              onPress: () => Linking.openSettings(),
            },
            {
              text: 'Cancel',
              style: 'destructive',
            },
          ]
        );
      } else {
        await Linking.openSettings();
      }
      return 'PROMPTED';
    }

    const { status: currentStatus, canAskAgain: canAskAgainAfterPrompting } =
      await Location.requestForegroundPermissionsAsync();

    if (
      currentStatus !== Location.PermissionStatus.GRANTED &&
      canAskAgainAfterPrompting
    ) {
      return 'NOT_PROMPTED';
    }

    switch (currentStatus) {
      case Location.PermissionStatus.GRANTED:
        return 'GRANTED';
      case Location.PermissionStatus.DENIED:
        return 'DENIED';
      default:
        return 'NOT_PROMPTED';
    }
  },

  getCoordinates: async () => {
    try {
      const { coords, mocked } = await Location.getCurrentPositionAsync({});
      if (mocked) {
        AnalyticsManager.logEvent({
          eventType: EventEnum.AppInfo,
          eventName: 'Location Mocked',
        });
      }
      return { ...coords, mocked };
    } catch (e) {
      AnalyticsManager.logEvent({
        eventType: EventEnum.AppInfo,
        eventName: 'Location Error',
        properties: {
          error: e.toString(),
        },
      });
      return {
        latitude: 0,
        longitude: 0,
        altitude: 0,
        accuracy: 0,
        altitudeAccuracy: 0,
        heading: 0,
        speed: 0,
        mocked: false,
      };
    }
  },
};

export default LocationManager;

import { Linking } from 'react-native';
import * as Location from 'expo-location';

import { PermissionManager } from './types';

interface LocationPermissionManager extends PermissionManager {
  getCoordinates: () => Promise<Location.LocationObjectCoords>;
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

    /**
     * Open phone's "Settings" app if permission is denied. Otherwise, open
     * permissions modal/dialog.
     */
    if (status !== Location.PermissionStatus.GRANTED && !canAskAgain) {
      await Linking.openSettings();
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
    const { coords } = await Location.getCurrentPositionAsync({});
    return coords;
  },
};

export default LocationManager;

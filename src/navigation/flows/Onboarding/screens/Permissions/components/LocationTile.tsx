import { AppState, Linking } from 'react-native';
import { Logger, truncateDecimal } from '@utils';
import { useEffect, useState } from 'react';

import { LocationManager } from '@managers';
import Tile from './Tile';
import { useUserDetailsMutation } from '@hooks';

const LocationTile = () => {
  const [isEnabled, setIsEnabled] = useState(false);

  const userDetailsMutation = useUserDetailsMutation();
  const enableLocation = async (isEnabled: boolean) => {
    setIsEnabled(isEnabled);

    try {
      // Only perform the work (requesting permissions) if the switch is enabled.
      if (isEnabled) {
        const status = await LocationManager.requestPermission();
        if (status !== 'GRANTED') {
          throw new Error('Location permission denied!');
        }

        const { latitude, longitude } = await LocationManager.getCoordinates();
        if (latitude == 0) {
          return;
        }
        await userDetailsMutation.mutateAsync({
          locationLat: truncateDecimal(latitude, 6),
          locationLon: truncateDecimal(longitude, 6),
          isOnboarding: true,
        });
      } else {
        await Linking.openSettings();
      }
    } catch (error) {
      // Revert back to previous state if the operation fails.
      setIsEnabled((isNotificationEnabled) => !isNotificationEnabled);
      Logger.error({ error });
    }
  };

  /**
   * This gets us the initial state of permissions as well as the state after the user
   * returns back from "Settings" app.
   */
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

  return (
    <Tile
      description="So you can find people based on your location."
      isEnabled={isEnabled}
      title="Location"
      onChange={enableLocation}
    />
  );
};

export default LocationTile;

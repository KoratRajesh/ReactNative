import * as MediaLibrary from 'expo-media-library';

import { AppState, Linking } from 'react-native';
import { useEffect, useState } from 'react';

import { Logger } from '@utils';
import { MediaStorageIcon } from '@components';
import Tile from './Tile';
import { dimensions } from '@foundation';

const MediaTile = () => {
  const [isEnabled, setIsEnabled] = useState(false);

  useEffect(() => {
    const getCurrentStatus = async () => {
      try {
        const { status } = await MediaLibrary.getPermissionsAsync(false, [
          'photo',
        ]);
        const isPermissionGranted = status === 'granted';

        setIsEnabled(isPermissionGranted);
      } catch (error) {
        Logger.error({ error });
      }
    };
    getCurrentStatus();
    const subscription = AppState.addEventListener('change', (status) => {
      if (status === 'active') {
        getCurrentStatus();
      }
    });

    return subscription.remove;
  }, []);

  const changeMediaPreference = async (isEnabled: boolean) => {
    setIsEnabled(isEnabled);

    try {
      // Only perform the work (requesting permissions) if the switch is enabled.
      if (isEnabled) {
        const { status, canAskAgain } = await MediaLibrary.getPermissionsAsync(
          false,
          ['photo']
        );
        if (status === 'undetermined' && canAskAgain) {
          await MediaLibrary.requestPermissionsAsync(false, ['photo']);
        } else {
          await Linking.openSettings();
        }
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
   * This runs after the screen is rendered first time as well as when the screen comes
   * back from Mobile "Settings" app. This gets us the initial state of permissions as
   * well as the state after the user returns back from "Settings" app.
   */

  return (
    <Tile
      description="So you can store Schmooze memes on your phone"
      icon={<MediaStorageIcon size={dimensions[5]} />}
      isEnabled={isEnabled}
      title="Media Storage"
      onChange={changeMediaPreference}
    />
  );
};

export default MediaTile;

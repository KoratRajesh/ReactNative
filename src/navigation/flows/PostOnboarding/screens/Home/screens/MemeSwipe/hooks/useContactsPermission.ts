import { useEffect, useState } from 'react';
import { AppState, Linking } from 'react-native';

import { useAuth } from '@hooks';

import { ContactsManager, PermissionStatus } from '@managers';
import { Logger } from '@utils';

const useContactsPermission = () => {
  const authToken = useAuth((auth) => auth.token);
  const [permissionStatus, setPermissionStatus] =
    useState<PermissionStatus | null>(null);

  /**
   * This gets the initial state of permissions as well as the state after the user
   * returns back from "Settings" app.
   */
  useEffect(() => {
    const updateContactsPreference = async () => {
      try {
        const status = await ContactsManager.getPermissionStatus();
        setPermissionStatus(status);
        if (status === 'GRANTED' && authToken) {
          await ContactsManager.syncContactsIfChanged(authToken);
        }
      } catch (error) {
        Logger.error({ error });
      }
    };

    updateContactsPreference();
    const subscription = AppState.addEventListener('change', (status) => {
      if (status === 'active') {
        updateContactsPreference();
      }
    });

    return subscription.remove;
  }, [authToken]);

  const requestPermission = async () => {
    if (permissionStatus !== 'DENIED' && authToken) {
      const status = await ContactsManager.requestPermission();
      if (status !== 'GRANTED') {
        throw new Error('Contacts permission denied.');
      }

      await ContactsManager.syncContactsIfChanged(authToken);
    } else {
      await Linking.openSettings();
    }
  };

  return {
    permissionStatus,
    requestPermission,
  };
};

export default useContactsPermission;

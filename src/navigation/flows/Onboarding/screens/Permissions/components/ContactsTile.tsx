import { useEffect, useState } from 'react';
import { AppState, Linking } from 'react-native';

import Tile from './Tile';

import { useAuth } from '@hooks';

import { ContactsManager } from '@managers';
import { Logger } from '@utils';

const ContactsTile = () => {
  const [isEnabled, setIsEnabled] = useState(false);
  const authToken = useAuth((auth) => auth.token);
  const enableContacts = async (isEnabled: boolean) => {
    setIsEnabled(isEnabled);

    try {
      // Only perform the work (requesting permissions) if the switch is enabled.
      if (isEnabled) {
        const status = await ContactsManager.requestPermission();
        if (status !== 'GRANTED') {
          throw new Error('Contacts permission denied');
        }
        if (!authToken) {
          throw new Error('Syncing Contacts: User Authentication Failed');
        }
        ContactsManager.syncAllContacts({ authToken });
      } else {
        await Linking.openSettings();
      }
    } catch (error) {
      // Revert back to previous state if the operation fails.
      setIsEnabled((isContactsEnabled) => !isContactsEnabled);
      Logger.error({ error });
    }
  };

  /**
   * This gets us the initial state of permissions as well as the state after the user
   * returns back from "Settings" app.
   */
  useEffect(() => {
    const updateContactsPreference = async () => {
      try {
        const status = await ContactsManager.getPermissionStatus();
        setIsEnabled(status === 'GRANTED');
        if (status === 'GRANTED') {
          if (!authToken) {
            throw new Error('Contacts Sync Failed - User not authenticated');
          }
          ContactsManager.syncAllContacts({ authToken });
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

  return (
    <Tile
      description="So you can connect with friends already on Schmooze."
      isEnabled={isEnabled}
      title="Contacts"
      onChange={enableContacts}
    />
  );
};

export default ContactsTile;

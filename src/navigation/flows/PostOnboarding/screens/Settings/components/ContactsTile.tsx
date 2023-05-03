import { useEffect, useState } from 'react';
import { AppState, Linking } from 'react-native';

import Tile from './Tile';

import { ContactsManager } from '@managers';
import { Logger } from '@utils';

const ContactsTile = () => {
  const [isEnabled, setIsEnabled] = useState(false);
  const enableContacts = async (isEnabled: boolean) => {
    setIsEnabled(isEnabled);

    try {
      // Only perform the work (requesting permissions) if the switch is enabled.
      if (isEnabled) {
        const status = await ContactsManager.requestPermission();
        if (status !== 'GRANTED') {
          throw new Error('Contacts permission denied.');
        }

        await ContactsManager.syncAllContacts();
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
          await ContactsManager.syncAllContacts();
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
  }, []);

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

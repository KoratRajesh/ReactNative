import { useEffect, useState } from 'react';
import { AppState, Linking } from 'react-native';

import Tile from './Tile';

import { useAuth } from '@hooks';

import { ContactsManager } from '@managers';
import { Logger } from '@utils';
import { ContactIcon } from '@components';
import { dimensions } from '@foundation';

const ContactsTile = () => {
  const [isEnabled, setIsEnabled] = useState(false);
  const authToken = useAuth((auth) => auth.token);
  const enableContacts = async (isEnabled: boolean) => {
    setIsEnabled(isEnabled);

    try {
      // Only perform the work (requesting permissions) if the switch is enabled.
      if (isEnabled && authToken) {
        const status = await ContactsManager.requestPermission();
        if (status !== 'GRANTED') {
          throw new Error('Contacts permission denied.');
        }

        await ContactsManager.syncContactsIfChanged(authToken);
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

  return (
    <Tile
      description="So you can connect with friends already on Schmooze"
      icon={<ContactIcon size={dimensions[5]} />}
      isEnabled={isEnabled}
      title="Contacts"
      onChange={enableContacts}
    />
  );
};

export default ContactsTile;

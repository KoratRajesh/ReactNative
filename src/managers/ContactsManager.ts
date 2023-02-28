import { Linking } from 'react-native';
import * as Contacts from 'expo-contacts';

import { useAuth } from '@hooks';

import { syncAllContacts as syncAllContactsWithServer } from '@api';

import type { PermissionManager } from './types';

interface ContactsPermissionManager extends PermissionManager {
  syncAllContacts: () => Promise<void>;
}

const ContactsManager: ContactsPermissionManager = {
  getPermissionStatus: async () => {
    const { status, canAskAgain } = await Contacts.getPermissionsAsync();
    if (status !== Contacts.PermissionStatus.GRANTED && canAskAgain) {
      return 'NOT_PROMPTED';
    }

    switch (status) {
      case Contacts.PermissionStatus.GRANTED:
        return 'GRANTED';
      case Contacts.PermissionStatus.DENIED:
        return 'DENIED';
      default:
        return 'NOT_PROMPTED';
    }
  },
  requestPermission: async () => {
    const { status, canAskAgain } = await Contacts.requestPermissionsAsync();
    if (status === Contacts.PermissionStatus.DENIED && !canAskAgain) {
      await Linking.openSettings();
      return 'PROMPTED';
    }

    const {
      status: statusAfterSettings,
      canAskAgain: canAskAgainAfterSettings,
    } = await Contacts.requestPermissionsAsync();

    if (
      statusAfterSettings !== Contacts.PermissionStatus.GRANTED &&
      canAskAgainAfterSettings
    ) {
      return 'NOT_PROMPTED';
    }

    switch (statusAfterSettings) {
      case Contacts.PermissionStatus.GRANTED:
        return 'GRANTED';
      case Contacts.PermissionStatus.DENIED:
        return 'DENIED';
      default:
        return 'NOT_PROMPTED';
    }
  },
  syncAllContacts: async () => {
    const authToken = useAuth.getState().token;
    console.log(authToken);
    if (!authToken) {
      throw new Error('User not authenticated');
    }

    const { status } = await Contacts.getPermissionsAsync();
    if (status === Contacts.PermissionStatus.GRANTED) {
      const { data } = await Contacts.getContactsAsync({
        fields: [
          Contacts.Fields.FirstName,
          Contacts.Fields.LastName,
          Contacts.Fields.PhoneNumbers,
          Contacts.Fields.Image,
        ],
      });

      const contactsPayload = data.map((contact) => {
        const payloadContact = {
          firstName: contact.firstName ?? '',
          lastName: contact.lastName ?? '',
          contactId: contact.id,
          contactNo:
            contact.phoneNumbers?.map((val) => {
              return val.number ?? '';
            }) ?? [],
        };
        return payloadContact;
      });

      await syncAllContactsWithServer({
        authToken,
        contacts: contactsPayload,
      });
    }
  },
};

export default ContactsManager;

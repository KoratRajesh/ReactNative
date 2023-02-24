import { Linking } from 'react-native';
import * as Contacts from 'expo-contacts';

import { syncAllContacts } from '@api';

import type { PermissionManager } from './types';

interface ContactsPermissionManager extends PermissionManager {
  syncAllContacts: ({ authToken }) => Promise<void>;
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
  syncAllContacts: async ({ authToken }) => {
    const { status } = await Contacts.getPermissionsAsync();
    if (status === 'granted') {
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
      syncAllContacts({ contacts: contactsPayload, authToken: authToken });
    }
  },
};

export default ContactsManager;

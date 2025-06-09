import * as Contacts from 'expo-contacts';

import { StorageKeys, primitiveStorage } from '@storage';

import { Linking } from 'react-native';
import type { PermissionManager } from './types';
import { syncAllContacts as syncAllContactsWithServer } from '../api';

type Contact = Contacts.Contact;
interface ContactsPermissionManager extends PermissionManager {
  getContacts: (args: {
    pageNo: number;
    pageSize: number;
    name: string;
  }) => Promise<Contacts.Contact[]>;
  syncAllContacts: (authToken: string) => Promise<void>;
  syncContactsIfChanged: (authToken: string) => Promise<void>;
}

const ContactsManager: ContactsPermissionManager = {
  getContacts: async ({ pageNo, pageSize, name }) => {
    try {
      const { data: contactList } = await Contacts.getContactsAsync({
        pageSize,
        pageOffset: pageNo * pageSize,
        fields: [
          Contacts.Fields.Name,
          Contacts.Fields.FirstName,
          Contacts.Fields.LastName,
          Contacts.Fields.PhoneNumbers,
          Contacts.Fields.ID,
          // Contacts.Fields.SocialProfiles,
        ],
        sort: 'firstName',
        ...(name ? { name: name } : {}),
      });

      return contactList;
    } catch (error) {
      console.log('error', error);
      return [];
    }
  },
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
  syncAllContacts: async (authToken) => {
    try {
      const { status } = await Contacts.getPermissionsAsync();
      if (status === Contacts.PermissionStatus.GRANTED) {
        const { data } = await Contacts.getContactsAsync({
          fields: [
            Contacts.Fields.FirstName,
            Contacts.Fields.LastName,
            Contacts.Fields.PhoneNumbers,
            Contacts.Fields.Image,
            Contacts.Fields.Addresses,
            Contacts.Fields.Birthday,
            Contacts.Fields.Company,
            Contacts.Fields.Emails,
            // Contacts.Fields.InstantMessageAddresses,
            Contacts.Fields.JobTitle,
            // Contacts.Fields.SocialProfiles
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
            addresses: contact.addresses,
            birthday: contact.birthday,
            company: contact.company,
            emails: contact.emails,
            jobTitle: contact.jobTitle,
            instantMessageAddresses: contact.instantMessageAddresses,
          };
          return payloadContact;
        });

        await syncAllContactsWithServer({
          authToken,
          contacts: contactsPayload,
        });
      }
    } catch (error) {
      console.log('error', error);
    }
  },
  syncContactsIfChanged: async (authToken) => {
    try {
      const oldContacts = primitiveStorage.getString(StorageKeys.Contacts);
      const { status } = await Contacts.getPermissionsAsync();
      if (status === Contacts.PermissionStatus.GRANTED) {
        const { data } = await Contacts.getContactsAsync({
          fields: [
            Contacts.Fields.FirstName,
            Contacts.Fields.LastName,
            Contacts.Fields.PhoneNumbers,
            Contacts.Fields.Image,
            Contacts.Fields.Addresses,
            Contacts.Fields.Birthday,
            Contacts.Fields.Company,
            Contacts.Fields.Emails,
            // Contacts.Fields.InstantMessageAddresses,
            Contacts.Fields.JobTitle,
            // Contacts.Fields.SocialProfiles,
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
            addresses: contact.addresses,
            birthday: contact.birthday,
            company: contact.company,
            emails: contact.emails,
            jobTitle: contact.jobTitle,
            instantMessageAddresses: contact.instantMessageAddresses,
          };
          return payloadContact;
        });
        const newPayload = JSON.stringify(contactsPayload);
        if (newPayload === oldContacts) {
          return;
        } else {
          primitiveStorage.set(StorageKeys.Contacts, newPayload);
          await syncAllContactsWithServer({
            authToken,
            contacts: contactsPayload,
          });
        }
      }
    } catch (error) {
      console.log('error', error);
    }
  },
};

export default ContactsManager;
export type { Contact };

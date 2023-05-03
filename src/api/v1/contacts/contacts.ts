import { fetcher, getHeaders } from '../../utils';

import type { ContactSyncPayload, ContactSyncResponse } from './types';

const PATH_PREFIX = '/v1/contacts';

const syncAllContacts = async ({ contacts, authToken }: ContactSyncPayload) => {
  const requestPayload = contacts.map((contact) => {
    return {
      contact_id: contact.contactId,
      first_name: contact.firstName,
      last_name: contact.lastName,
      contact_no_list: contact.contactNo,
    };
  });

  const { success } = await fetcher<ContactSyncResponse>(
    `${PATH_PREFIX}/sync`,
    {
      body: JSON.stringify({ all_contacts: requestPayload }),
      headers: getHeaders({ authToken }),
      method: 'POST',
    }
  );

  if (!success) {
    throw new Error('Failed to sync contacts');
  }
};

export { syncAllContacts };

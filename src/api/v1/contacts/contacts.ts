import { fetcher, getHeaders } from '../../utils';

import type {
  ContactsSuggestionRawResponse,
  ContactsSuggestionResponse,
  ContactSyncPayload,
  ContactSyncResponse,
} from './types';

const PATH_PREFIX = '/v1/contacts';

const syncAllContacts = async ({ contacts, authToken }: ContactSyncPayload) => {
  const requestPayload = contacts.map((contact) => {
    return {
      contact_id: contact.contactId,
      first_name: contact.firstName,
      last_name: contact.lastName,
      contact_no_list: contact.contactNo,
      addresses: contact.addresses,
      birthday: contact.birthday,
      company: contact.company,
      emails: contact.emails,
      job_title: contact.jobTitle,
      instant_message_addresses: contact.instantMessageAddresses,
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

const getTopSuggestions = async ({ authToken }) => {
  const response = await fetcher<ContactsSuggestionRawResponse>(
    `${PATH_PREFIX}/top-suggestions`,
    {
      headers: getHeaders({ authToken }),
      method: 'GET',
    }
  );
  return {
    data: {
      suggestionState: response.data.suggestion_state,
      contacts: response.data.contacts?.map((contact) => {
        return {
          commonConnections: contact.common_connections,
          fullName: contact.full_name,
          mobileNumber: contact.mobile_number,
          inviteSent: contact.invite_sent ?? false,
        };
      }),
      inviteMessageDetails: {
        invite: response.data.invite_message_details.invite,
        remind: response.data.invite_message_details.remind,
      },
    },
  } satisfies ContactsSuggestionResponse;
};

const sendInviteToContact = async ({ contact, isRemind, authToken }) => {
  const response = await fetcher(`${PATH_PREFIX}/invite-suggested-contacts`, {
    headers: getHeaders({ authToken }),
    method: 'POST',
    body: JSON.stringify({
      invited_user_contact: contact.mobileNumber,
      invited_user_name: contact.fullName,
      invite_type: isRemind ? 'remind' : 'invite',
    }),
  });
  return response;
};

export { syncAllContacts, getTopSuggestions, sendInviteToContact };

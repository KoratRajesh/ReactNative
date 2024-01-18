import { Address, Date, Email, InstantMessageAddress } from 'expo-contacts';
import type { CamelCasedPropertiesDeep } from 'type-fest';

export interface ContactRawPayload {
  contact_id: string;
  first_name: string;
  last_name: string;
  contact_no: string[];
  addresses: Address[] | undefined;
  birthday: Date | undefined;
  company: string | undefined;
  emails: Email[] | undefined;
  job_title: string | undefined;
  instant_message_addresses: InstantMessageAddress[] | undefined;
}

export interface ContactSyncResponse {
  success: boolean;
}

export interface ContactSyncPayload {
  contacts: Array<ContactPayload>;
  authToken: string;
}

export interface ContactsSuggestionRawResponse {
  data: {
    contacts?: {
      full_name: string;
      mobile_number: string;
      common_connections: number;
      invite_sent?: boolean;
    }[];
    suggestion_state:
      | 'SUGGESTION_FOUND'
      | 'SUGGESTION_IN_PROGRESS'
      | 'NO_SUGGESTION_FOUND'
      | 'LOADING_IN_PROGRESS'
      | 'USER_CONTACTS_UNAVAILABLE';
    invite_message_details: {
      invite: {
        message: string;
      };
      remind: {
        message: string;
      };
    };
  };
}

export type ContactsSuggestionResponse =
  CamelCasedPropertiesDeep<ContactsSuggestionRawResponse>;

type ContactPayload = CamelCasedPropertiesDeep<ContactRawPayload>;

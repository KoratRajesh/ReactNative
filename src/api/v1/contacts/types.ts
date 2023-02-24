import type { CamelCasedPropertiesDeep } from 'type-fest';

export interface ContactRawPayload {
  contact_id: string;
  first_name: string;
  last_name: string;
  contact_no: string[];
}

export interface ContactSyncResponse {
  success: boolean;
}

export interface ContactSyncPayload {
  contacts: Array<ContactPayload>;
  authToken: string;
}

type ContactPayload = CamelCasedPropertiesDeep<ContactRawPayload>;

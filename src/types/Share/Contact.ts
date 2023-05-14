import { CamelCasedPropertiesDeep } from 'type-fest';

export type Contact = {
  name: string;
  contactNo: string;
};

export type RawContact = CamelCasedPropertiesDeep<Contact>;

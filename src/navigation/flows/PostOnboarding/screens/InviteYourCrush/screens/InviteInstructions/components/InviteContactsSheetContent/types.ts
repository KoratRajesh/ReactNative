import { Contact } from 'expo-contacts';

export type Props = {
  onSelect: (contact: Contact) => void;
};

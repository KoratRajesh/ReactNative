import * as Contacts from 'expo-contacts';
export type MemeSheetContextType = {
  selectedContacts: Contacts.Contact[];
  setSelectedContacts: React.Dispatch<React.SetStateAction<Contacts.Contact[]>>;
  handleShareContacts: () => Promise<void>;
  label: string;
  loading: boolean;
  setLabel: React.Dispatch<React.SetStateAction<string>>;
  setLoading: React.Dispatch<React.SetStateAction<boolean>>;
};

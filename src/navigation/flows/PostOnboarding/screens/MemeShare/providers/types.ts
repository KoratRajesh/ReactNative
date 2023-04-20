import * as Contacts from 'expo-contacts';
export type ISelectedChatRoom = {
  chatRoomId: string;
  userIds: number[];
};
export type MemeSheetContextType = {
  selectedContacts: Contacts.Contact[];
  setSelectedContacts: React.Dispatch<React.SetStateAction<Contacts.Contact[]>>;
  handleShareContacts: () => Promise<void>;
  setType: React.Dispatch<React.SetStateAction<string>>;
  setUrl: React.Dispatch<React.SetStateAction<string>>;
  setMemeId: React.Dispatch<React.SetStateAction<string>>;
  memeId: string;
  label: string;
  setLabel: React.Dispatch<React.SetStateAction<string>>;
  loading: boolean;
  setLoading: React.Dispatch<React.SetStateAction<boolean>>;
  selectedChatrooms: ISelectedChatRoom[];
  setSelectedChatrooms: React.Dispatch<
    React.SetStateAction<ISelectedChatRoom[]>
  >;
};

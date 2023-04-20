import {
  ReactNode,
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { MemeSheetContextType } from './types';
import * as Contacts from 'expo-contacts';
import { shareToSMS } from '../shareUtils';
import useMemeShareMutation from '@hooks/shareData/useShareMemeMutation';
import { AllChatRoom } from '@hooks/chatData/useChatListQuery/types';
import { RecentlySharedUser } from '@types';
const outOfScopeFn = () => console.warn('You are using it out of scope');
export const MemeSheetContext = createContext<MemeSheetContextType>({
  selectedContacts: [],
  setSelectedContacts: outOfScopeFn,
  handleShareContacts: async () => {
    console.warn('handleShareContacts is not implemented');
  },
  label: 'Send Separately',
  setLabel: outOfScopeFn,
  loading: false,
  setLoading: outOfScopeFn,
  setType: outOfScopeFn,
  setUrl: outOfScopeFn,
  memeId: '',
  setMemeId: outOfScopeFn,
  selectedChatrooms: [],
  setSelectedChatrooms: outOfScopeFn,
  selectedUsers: [],
  setSelectedUsers: outOfScopeFn,
});

interface Props {
  children: ReactNode;
}

export const MemeSheetProvider = ({ children }: Props) => {
  const [selectedContacts, setSelectedContacts] = useState<Contacts.Contact[]>(
    []
  );
  const [selectedChatrooms, setSelectedChatrooms] = useState<AllChatRoom[]>([]);
  const [selectedUsers, setSelectedUsers] = useState<RecentlySharedUser[]>([]);

  const { mutate } = useMemeShareMutation();
  const [loading, setLoading] = useState(false);
  const [label, setLabel] = useState('');
  const [type, setType] = useState('');
  const [url, setUrl] = useState('');
  const [memeId, setMemeId] = useState('');
  useEffect(() => {
    if (selectedContacts.length > 0) {
      setLabel(`Send Separately (${selectedContacts.length})`);
    } else {
      setLabel('Send Separately');
    }
  }, [selectedContacts]);
  const handleShareContacts = useCallback(async () => {
    setLoading(true);
    try {
      if (selectedChatrooms.length > 0) {
        const chatroomList = selectedChatrooms.map((room) => room.chatRoomId);
        await mutate({
          memeId,
          type: 'internal',
          chatroomList,
        });
        setLoading(false);
        setLabel('Sent Successfully');
      } else {
        const contactsWithName = selectedContacts.map((contact) => {
          const phoneNumbers = contact.phoneNumbers?.map(
            (number) => number.number
          );
          const name = contact.name ?? '';
          const firstPhoneNumber =
            phoneNumbers && phoneNumbers.length > 0
              ? phoneNumbers[0] ?? ''
              : '';
          return { contact_name: name, contact_no: firstPhoneNumber };
        });
        const contactsWithoutName = selectedContacts.flatMap((contact) => {
          return (
            contact.phoneNumbers &&
            contact.phoneNumbers.map((phone) => phone.number)
          );
        });
        await mutate({
          memeId,
          type: 'external',
          contactList: contactsWithName,
        });
        shareToSMS({ contacts: contactsWithoutName, url, type }).then(() =>
          setLoading(false)
        );
      }
    } catch (error) {
      console.error('Error:', error);
      setLoading(false);
    }
  }, [selectedContacts, memeId, mutate, type, url, selectedChatrooms]);

  const contextValue = useMemo(
    () => ({
      handleShareContacts,
      label,
      loading,
      selectedContacts,
      setLabel,
      setLoading,
      setSelectedContacts,
      setType,
      setUrl,
      memeId,
      setMemeId,
      selectedChatrooms,
      setSelectedChatrooms,
      selectedUsers,
      setSelectedUsers,
    }),
    [
      handleShareContacts,
      label,
      loading,
      selectedContacts,
      setLabel,
      setLoading,
      setSelectedContacts,
      setType,
      setUrl,
      memeId,
      setMemeId,
      selectedChatrooms,
      setSelectedChatrooms,
      selectedUsers,
      setSelectedUsers,
    ]
  );

  return (
    <MemeSheetContext.Provider value={contextValue}>
      {children}
    </MemeSheetContext.Provider>
  );
};

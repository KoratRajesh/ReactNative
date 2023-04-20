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
export const MemeSheetContext = createContext<MemeSheetContextType>({
  selectedContacts: [],
  setSelectedContacts: () => {
    console.warn('setSelectedContacts is not implemented');
  },
  handleShareContacts: async () => {
    console.warn('handleShareContacts is not implemented');
  },
  label: 'Send Separately',
  loading: false,
  setLabel: () => {
    console.warn('setLabel is not implemented');
  },
  setLoading: () => {
    console.warn('setLoading is not implemented');
  },
  setType: () => {
    console.warn('setType is not implemented');
  },
  setUrl: () => {
    console.warn('setmeme is not implemented');
  },
  setMemeId: () => {
    console.warn('setSelectedContacts is not implemented');
  },
  memeId: '',
  selectedChatrooms: [],
  setSelectedChatrooms: () => {
    console.warn('You are using it out of scope');
  },
});

interface Props {
  children: ReactNode;
}

export const MemeSheetProvider = ({ children }: Props) => {
  const [selectedContacts, setSelectedContacts] = useState<Contacts.Contact[]>(
    []
  );
  const [selectedChatrooms, setSelectedChatrooms] = useState<AllChatRoom[]>([]);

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
        console.log('hi');
        await mutate({
          memeId,
          type: 'internal',
          chatroomList,
        });
        setLoading(false);
        setLabel('Sent Successfully');
      } else {
        console.log('hello');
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
    ]
  );

  return (
    <MemeSheetContext.Provider value={contextValue}>
      {children}
    </MemeSheetContext.Provider>
  );
};

import {
  ReactNode,
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { ISelectedChatRoom, MemeSheetContextType } from './types';
import * as Contacts from 'expo-contacts';
import useMemeShareMutation from '@hooks/shareData/useShareMemeMutation';
import { BottomSheetRef } from '@components';

const outOfScopeFn = async () => console.warn('You are using it out of scope');

export const MemeSheetContext = createContext<MemeSheetContextType>({
  selectedContacts: [],
  setSelectedContacts: outOfScopeFn,
  handleShareContacts: outOfScopeFn,
  setLabel: outOfScopeFn,
  setType: outOfScopeFn,
  setUrl: outOfScopeFn,
  memeId: '',
  setMemeId: outOfScopeFn,
  selectedChatrooms: [],
  setSelectedChatrooms: outOfScopeFn,
  loading: false,
  setLoading: outOfScopeFn,
});

interface Props {
  children: ReactNode;
}

export const MemeSheetProvider = ({ children }: Props) => {
  const [selectedContacts, setSelectedContacts] = useState<Contacts.Contact[]>(
    []
  );
  const [selectedChatrooms, setSelectedChatrooms] = useState<
    ISelectedChatRoom[]
  >([]);

  const { mutate } = useMemeShareMutation();
  const [label, setLabel] = useState('');
  const [type, setType] = useState<'image' | 'video'>('image');
  const [loading, setLoading] = useState(false);
  const [url, setUrl] = useState('');
  const [memeId, setMemeId] = useState('');
  const bottomSheetRef = useRef<BottomSheetRef>(null);
  const contactSearchRef = useRef<BottomSheetRef>(null);

  useEffect(() => {
    if (selectedContacts.length + selectedChatrooms.length > 0) {
      setLabel(
        `Send Separately (${
          selectedContacts.length + selectedChatrooms.length
        })`
      );
    }
  }, [selectedContacts, selectedChatrooms]);
  const handleShareContacts = useCallback(async () => {
    try {
      if (selectedChatrooms.length > 0) {
        await mutate({
          memeId,
          type: 'internal',
          chatroomList: selectedChatrooms.map((room) => room.chatRoomId),
          ref: bottomSheetRef,
          item: { id: 10, name: 'internal', type, url },
          setLoading,
        });
        setSelectedChatrooms([]);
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
          ref: bottomSheetRef,
          platformId: '1',
          item: { id: 1, name: 'Text', type, url },
          contactsWithoutName,
          contactRef: contactSearchRef,
          setLoading,
        });
        setSelectedContacts([]);
      }
    } catch (error) {
      console.error('Error:', error);
    }
  }, [selectedContacts, memeId, mutate, type, url, selectedChatrooms]);

  const contextValue = useMemo(
    () => ({
      handleShareContacts,
      label,
      selectedContacts,
      setLabel,
      setSelectedContacts,
      setType,
      setUrl,
      memeId,
      setMemeId,
      selectedChatrooms,
      setSelectedChatrooms,
      bottomSheetRef,
      contactSearchRef,
      loading,
      setLoading,
    }),
    [
      handleShareContacts,
      label,
      selectedContacts,
      setLabel,
      setSelectedContacts,
      setType,
      setUrl,
      memeId,
      setMemeId,
      selectedChatrooms,
      setSelectedChatrooms,
      bottomSheetRef,
      loading,
      setLoading,
      contactSearchRef,
    ]
  );

  return (
    <MemeSheetContext.Provider value={contextValue}>
      {children}
    </MemeSheetContext.Provider>
  );
};

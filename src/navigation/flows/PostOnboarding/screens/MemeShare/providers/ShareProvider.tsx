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
});

interface Props {
  children: ReactNode;
}

export const MemeSheetProvider = ({ children }: Props) => {
  const [selectedContacts, setSelectedContacts] = useState<Contacts.Contact[]>(
    []
  );
  const [loading, setLoading] = useState(false);
  const [label, setLabel] = useState('');

  useEffect(() => {
    if (selectedContacts.length > 0) {
      setLabel(`Send Separately (${selectedContacts.length})`);
    } else {
      setLabel('Send Separately');
    }
  }, [selectedContacts]);

  const handleShareContacts = useCallback(async () => {
    console.log('reached');
    console.log({ selectedContacts });
  }, [selectedContacts]);

  const contextValue = useMemo(
    () => ({
      handleShareContacts,
      label,
      loading,
      selectedContacts,
      setLabel,
      setLoading,
      setSelectedContacts,
    }),
    [
      handleShareContacts,
      label,
      loading,
      selectedContacts,
      setLabel,
      setLoading,
      setSelectedContacts,
    ]
  );

  return (
    <MemeSheetContext.Provider value={contextValue}>
      {children}
    </MemeSheetContext.Provider>
  );
};

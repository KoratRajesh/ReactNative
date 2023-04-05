import { useQuery } from '@tanstack/react-query';
import Constants from 'expo-constants';
import * as Contacts from 'expo-contacts';
import { Logger, QueryKeyGenerator } from '@utils';

const REQUEST_RETRY_COUNT: number =
  Constants.expoConfig?.extra?.requestRetryCount;

interface Options {
  searchTerm: string;
}

const useContactSearchQuery = ({ searchTerm, ...options }: Options) => {
  const PAGE_SIZE = 10;
  const contactSearchQuery = useQuery({
    queryKey: QueryKeyGenerator.ContactSearch(searchTerm),
    queryFn: async () => {
      const { status } = await Contacts.getPermissionsAsync();
      if (status === 'granted') {
        const { data } = await Contacts.getContactsAsync({
          pageSize: PAGE_SIZE,
          pageOffset: 1 * PAGE_SIZE,
          fields: [
            Contacts.Fields.Name,
            Contacts.Fields.FirstName,
            Contacts.Fields.LastName,
            Contacts.Fields.PhoneNumbers,
            Contacts.Fields.ID,
          ],
        });
        if (data.length > 0) {
          const filteredContacts = data.filter(
            (contact) =>
              contact.name && contact.name.toLowerCase().includes(searchTerm)
          );
          console.log(filteredContacts.length);
          return filteredContacts;
        }
      }
    },
    enabled: true,
    refetchOnReconnect: true,
    refetchOnWindowFocus: true,
    retry: REQUEST_RETRY_COUNT,
    onError: (error) => {
      Logger.error({
        error: new Error('Failed to search contacts', { cause: error }),
      });
    },
    ...options,
  });

  return contactSearchQuery;
};

export default useContactSearchQuery;

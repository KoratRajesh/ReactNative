import { useInfiniteQuery } from '@tanstack/react-query';
import Constants from 'expo-constants';

import { Contact, ContactsManager } from '@managers';
import { Logger, QueryKeyGenerator } from '@utils';

const PAGE_SIZE = 10;
const REQUEST_RETRY_COUNT: number =
  Constants.expoConfig?.extra?.requestRetryCount;

const useContactListQuery = (
  args: { pageSize: number } = { pageSize: PAGE_SIZE }
) => {
  const contactListQuery = useInfiniteQuery({
    queryKey: QueryKeyGenerator.ContactList(),
    queryFn: async ({ pageParam = 0 }) => {
      const status = await ContactsManager.getPermissionStatus();
      if (status === 'GRANTED') {
        const contactList = await ContactsManager.getContacts({
          pageNo: pageParam,
          pageSize: args.pageSize,
        });

        return contactList;
      } else {
        throw new Error('Contacts permission not granted.');
      }
    },
    getNextPageParam: (lastBatch, pages) => {
      if (lastBatch.length < PAGE_SIZE) {
        return;
      }

      return pages.length;
    },
    refetchOnReconnect: false,
    refetchOnWindowFocus: true,
    retry: REQUEST_RETRY_COUNT,
    staleTime: 30000,
    cacheTime: 0,
    onError: (error) => {
      Logger.error({
        error: new Error('Failed to search contacts', { cause: error }),
      });
    },
  });

  return contactListQuery;
};

export default useContactListQuery;
export type { Contact as ContactListQueryPageItem };

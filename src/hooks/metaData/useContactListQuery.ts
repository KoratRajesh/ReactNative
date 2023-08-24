import { useInfiniteQuery } from '@tanstack/react-query';

import { Contact, ContactsManager } from '@managers';
import { Logger, QueryKeyGenerator } from '@utils';
import { useSignInStatus } from '@hooks/auth';
import Constants from 'expo-constants';
const PAGE_SIZE = 10;

const REQUEST_RETRY_COUNT: number =
  Constants.expoConfig?.extra?.requestRetryCount;

const useContactListQuery = ({ query }: { query: string }) => {
  const { isSignedIn } = useSignInStatus();
  const contactListQuery = useInfiniteQuery({
    queryKey: QueryKeyGenerator.ContactSearch(query),
    queryFn: async ({ pageParam = 0 }) => {
      const status = await ContactsManager.getPermissionStatus();
      if (status === 'GRANTED') {
        const contactList = await ContactsManager.getContacts({
          pageNo: pageParam,
          pageSize: PAGE_SIZE,
          name: query ?? '',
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
    enabled: isSignedIn && query.length >= 0,
    refetchOnReconnect: true,
    refetchOnWindowFocus: true,
    retry: REQUEST_RETRY_COUNT,
    staleTime: 0,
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

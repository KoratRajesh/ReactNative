import { Contact, ContactsManager } from '@managers';
import {
  Logger,
  QueryKeyGenerator,
  retryCondition,
  retryDelayCondition,
} from '@utils';

import { useInfiniteQuery } from '@tanstack/react-query';
import { useSignInStatus } from '@hooks/auth';

const PAGE_SIZE = 10;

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
    retry: (count: number, error: Error) => {
      return retryCondition(count, error);
    },
    retryDelay: (failureCount: number, error: Error) => {
      return retryDelayCondition(failureCount, error);
    },
    staleTime: 0,
    cacheTime: 0,
    onError: () => {
      Logger.error({
        error: new Error('Failed to search contacts'),
      });
    },
  });

  return contactListQuery;
};

export default useContactListQuery;
export type { Contact as ContactListQueryPageItem };

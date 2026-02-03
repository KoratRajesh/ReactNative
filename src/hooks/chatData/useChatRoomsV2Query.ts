import type { ChatRoom } from '@types';
import { QueryKeyGenerator } from '@utils';
import { UseQueryOptions, useQuery } from '@tanstack/react-query';
import { useSignInStatus } from '../auth';

interface Options<TData>
  extends Omit<
    UseQueryOptions<ChatRoom[], unknown, TData, string[]>,
    'queryKey' | 'queryFn' | 'select'
  > {
  select?: (data: ChatRoom[]) => TData;
}

/**
 * Hook to access chatrooms data from the query cache
 * Data is populated and kept up-to-date by useChatRoomsV2Listener
 * This hook provides a standard React Query interface to read that data
 *
 * @example
 * ```typescript
 * const { data: chatrooms, isLoading } = useChatRoomsV2Query();
 * ```
 */
const useChatRoomsV2Query = <T = ChatRoom[]>({
  ...options
}: Options<T> = {}) => {
  const { isSignedIn } = useSignInStatus();

  const chatRoomsQuery = useQuery({
    queryKey: QueryKeyGenerator.ChatRoomsV2(),
    // No queryFn needed - data is populated by useChatRoomsV2Listener
    // This query just reads from the cache
    queryFn: () => {
      return [] as unknown as ChatRoom[];
    },
    enabled: isSignedIn,
    // Don't refetch - the listener handles all updates
    refetchOnMount: false,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
    ...options,
  });

  return chatRoomsQuery;
};

export default useChatRoomsV2Query;

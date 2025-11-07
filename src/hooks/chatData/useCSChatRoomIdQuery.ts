import {
  Logger,
  QueryKeyGenerator,
  retryCondition,
  retryDelayCondition,
} from '@utils';
import { MetaInfoStorageKeys, primitiveStorage } from '@storage';
import { UseQueryOptions, useQuery } from '@tanstack/react-query';
import { useAuth, useSignInStatus } from '../auth';

import type { ChatRoom } from '@types';
import { getCSChatRoomId } from '@api';

type ChatRoomId = ChatRoom['chatRoomId'];
interface Options<TData>
  extends Omit<
    UseQueryOptions<ChatRoomId, unknown, TData, string[]>,
    'queryKey' | 'queryFn' | 'cacheTime' | 'select'
  > {
  select?: (id: ChatRoomId) => TData;
}

const useCSChatRoomIdQuery = <T = ChatRoomId>({
  onError,
  ...options
}: Options<T> = {}) => {
  const authToken = useAuth((auth) => auth.token);
  const { isSignedIn } = useSignInStatus();

  const userDetailsQuery = useQuery({
    queryKey: QueryKeyGenerator.CSChatRoomId(),
    queryFn: async () => {
      if (!authToken) {
        throw new Error('User not authenticated!');
      }
      let chatRoomId = primitiveStorage.getString(
        MetaInfoStorageKeys.CSChatRoomId
      );
      if (chatRoomId) {
        return chatRoomId;
      }
      chatRoomId = await getCSChatRoomId({
        authToken,
      });
      setTimeout(
        () =>
          primitiveStorage.set(MetaInfoStorageKeys.CSChatRoomId, chatRoomId),
        0
      );

      return chatRoomId;
    },
    cacheTime: Infinity,
    enabled: isSignedIn,
    refetchOnReconnect: true,
    staleTime: Infinity,
    retry: (count: number, error: Error) => {
      return retryCondition(count, error);
    },
    retryDelay: (failureCount: number, error: Error) => {
      return retryDelayCondition(failureCount, error);
    },
    placeholderData: () =>
      primitiveStorage.getString(MetaInfoStorageKeys.CSChatRoomId),
    onError: (error) => {
      if (onError) {
        onError(error);
      }

      Logger.error({
        error: new Error('Failed to fetch customer support chat room ID.'),
      });
    },
    ...options,
  });

  return userDetailsQuery;
};

export default useCSChatRoomIdQuery;

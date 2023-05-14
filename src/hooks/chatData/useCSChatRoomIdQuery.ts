import { useQuery, UseQueryOptions } from '@tanstack/react-query';
import Constants from 'expo-constants';

import { useAuth, useSignInStatus } from '../auth';

import { getCSChatRoomId } from '@api';

import { Logger, QueryKeyGenerator } from '@utils';
import { MetaInfoStorageKeys, primitiveStorage } from '@storage';

import type { ChatRoom } from '@types';

const REQUEST_RETRY_COUNT: number =
  Constants.expoConfig?.extra?.requestRetryCount;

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
    queryFn: async ({ signal }) => {
      if (!authToken) {
        throw new Error('User not authenticated!');
      }

      const chatRoomId = await getCSChatRoomId({
        authToken,
        abortSignal: signal,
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
    refetchOnWindowFocus: true,
    retry: REQUEST_RETRY_COUNT,
    placeholderData: () =>
      primitiveStorage.getString(MetaInfoStorageKeys.CSChatRoomId),
    onError: (error) => {
      if (onError) {
        onError(error);
      }

      Logger.error({
        error: new Error('Failed to fetch customer support chat room ID.', {
          cause: error,
        }),
      });
    },
    ...options,
  });

  return userDetailsQuery;
};

export default useCSChatRoomIdQuery;

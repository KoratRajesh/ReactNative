import {
  Logger,
  QueryKeyGenerator,
  retryCondition,
  retryDelayCondition,
} from '@utils';
import { UseQueryOptions, useQuery } from '@tanstack/react-query';
import { useAuth, useSignInStatus } from './auth';

import { getChatFeatures } from '@api';
import { useChatRoomsV2Query } from './chatData';

type APIResponse = Awaited<ReturnType<typeof getChatFeatures>>;
type QueryData = APIResponse;
interface Options<TData>
  extends Omit<
    UseQueryOptions<QueryData, unknown, TData, string[]>,
    'queryKey' | 'queryFn'
  > {
  select?: (data: QueryData) => TData;
}

export interface UseChatFeaturesQueryProps {
  chatRoomId: string;
  otherUserId: number;
}

const useChatFeaturesQuery = <T = QueryData>(
  { chatRoomId, otherUserId }: UseChatFeaturesQueryProps,
  { onError, ...options }: Options<T> = {}
) => {
  const { isSignedIn } = useSignInStatus();
  const authToken = useAuth((auth) => auth.token);

  // Check if feature flags are already available on the chatroom Firestore document
  const { data: chatroomsData } = useChatRoomsV2Query();
  const chatroomFeatureFlags = chatroomsData?.find(
    (room) => room.chatRoomId === chatRoomId
  )?.featureFlags;
  // Only call the API if the chatroom-level feature_flags are not present
  const hasRoomLevelFlags =
    chatroomFeatureFlags?.viewOncePhrotoEnabled !== undefined ||
    chatroomFeatureFlags?.multiplePhotosEnabled !== undefined;

  const query = useQuery({
    queryKey: QueryKeyGenerator.ChatFeatures(chatRoomId),
    queryFn: async () => {
      if (!authToken) {
        throw new Error('User not authenticated!');
      }
      // If flags are present in chatroom data, use them directly — no API call needed
      if (hasRoomLevelFlags && chatroomFeatureFlags) {
        return {
          view_once_photo_enabled:
            chatroomFeatureFlags.viewOncePhrotoEnabled ?? false,
          multiple_photos_enabled:
            chatroomFeatureFlags.multiplePhotosEnabled ?? false,
        } satisfies APIResponse;
      }

      const data = await getChatFeatures({
        authToken,
        chatRoomId,
        otherUserId,
      });
      return data;
    },
    staleTime: Infinity,
    cacheTime: Infinity,
    enabled: isSignedIn && !!chatRoomId && !!otherUserId,
    refetchOnReconnect: !hasRoomLevelFlags,
    refetchOnWindowFocus: false,
    retry: (count: number, error: Error) => {
      return retryCondition(count, error);
    },
    retryDelay: (failureCount: number, error: Error) => {
      return retryDelayCondition(failureCount, error);
    },
    onError: (error) => {
      if (onError) {
        onError(error);
      }

      Logger.error({
        error: new Error('Failed to get chat features'),
      });
    },
    ...options,
  });

  return query;
};

export default useChatFeaturesQuery;

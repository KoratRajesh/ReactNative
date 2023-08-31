import { useQuery } from '@tanstack/react-query';
import firestore from '@react-native-firebase/firestore';
import Constants from 'expo-constants';

import { useSignInStatus } from '../../auth';
import useUserDetailsQuery from '../useUserDetailsQuery';

import { Logger, QueryKeyGenerator } from '@utils';

import type {
  Options,
  QueryData,
  RecentlySharedUser,
  RecentlySharedUserRaw,
} from './types';

const REQUEST_RETRY_COUNT: number =
  Constants.expoConfig?.extra?.requestRetryCount;

const useRecentlySharedUserListQuery = <T = QueryData>(
  options: Options<T> = {}
) => {
  const { isSignedIn } = useSignInStatus();
  const { data: userId } = useUserDetailsQuery({
    select: (userDetails) => userDetails.userId,
    notifyOnChangeProps: ['data'],
  });

  const recentShareListQuery = useQuery({
    queryKey: QueryKeyGenerator.RecentlySharedUsers(),
    queryFn: async () => {
      if (!userId) {
        throw new Error('Failed to obtain user ID');
      }

      const query = firestore()
        .collection('user-profiles')
        .doc(userId.toString())
        .collection('recent_shares')
        .orderBy('updated_at', 'desc');

      const collectionSnapshot = await query.get();
      const chatRoomList: RecentlySharedUser[] = [];

      collectionSnapshot.docs.forEach((doc) => {
        const rawChatRoom = doc.data() as RecentlySharedUserRaw;
        chatRoomList.push({
          externalShareMeta: {
            contactName: rawChatRoom.external_share_meta.contact_name,
            contactNo: rawChatRoom.external_share_meta.contact_no,
            sharePlatformId: rawChatRoom.external_share_meta.share_platform_id,
          },
          internalShareMeta: {
            profilePhoto: rawChatRoom.internal_share_meta.profile_photo,
            shareWithUserId:
              rawChatRoom.internal_share_meta.share_with_user_id == 0
                ? parseInt(rawChatRoom.external_share_meta.contact_no)
                : rawChatRoom.internal_share_meta.share_with_user_id,
            userName: rawChatRoom.internal_share_meta.user_name,
          },
          shareType: rawChatRoom.share_type,
          updatedAt: rawChatRoom.updated_at,
          userId: rawChatRoom.user_id,
        });
      });

      return chatRoomList;
    },
    enabled: isSignedIn && !!userId,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
    retry: REQUEST_RETRY_COUNT,
    cacheTime: 5000,
    staleTime: 10000,
    onError: (error) => {
      Logger.error({
        error: new Error('Failed to fetch recently shared users list', {
          cause: error,
        }),
      });
    },
    ...options,
  });

  return recentShareListQuery;
};

export default useRecentlySharedUserListQuery;

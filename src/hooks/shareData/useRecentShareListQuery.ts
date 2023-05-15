import { useQuery } from '@tanstack/react-query';
import firestore from '@react-native-firebase/firestore';

import { useSignInStatus } from '../auth';
import { useUserDetailsQuery } from '../userDetails';

import { getParsedRecentList } from './utils';
import { Logger, QueryKeyGenerator } from '@utils';

const useRecentShareListQuery = ({ ...options }) => {
  const { isSignedIn } = useSignInStatus();
  const { data: userId } = useUserDetailsQuery({
    select: (userDetails) => userDetails.userId,
    notifyOnChangeProps: ['data'],
  });

  const REQUEST_RETRY_COUNT = 3;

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
      const chatRoomList = getParsedRecentList(collectionSnapshot);

      return chatRoomList;
    },
    enabled: isSignedIn && !!userId,
    retry: REQUEST_RETRY_COUNT,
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

export default useRecentShareListQuery;

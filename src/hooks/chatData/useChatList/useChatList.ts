import { useQuery, UseQueryOptions } from '@tanstack/react-query';
import firestore from '@react-native-firebase/firestore';
import Constants from 'expo-constants';

import { useSignInStatus } from '../../auth';
import { useUserDetailsQuery } from '../../userDetails';

import { Logger, QueryKeyGenerator } from '@utils';

const REQUEST_RETRY_COUNT: number =
  Constants.expoConfig?.extra?.requestRetryCount;

type Options = Omit<
  UseQueryOptions<string[], unknown, string[], string[]>,
  'queryKey' | 'queryFn' | 'select'
>;

const useChatList = ({ onError, ...options }: Options = {}) => {
  const { isSignedIn } = useSignInStatus();
  const { data: userId } = useUserDetailsQuery({
    select: (userDetails) => userDetails.userId,
    notifyOnChangeProps: ['data'],
  });

  const chatListQuery = useQuery({
    queryKey: QueryKeyGenerator.ChatList(),
    queryFn: async () => {
      if (!userId) {
        throw new Error('Failed to obtain user ID');
      }

      console.log(userId);

      const chatroomList = await firestore()
        .collection('chatrooms_v2')
        .where('user_ids', 'array-contains', userId)
        .where('is_active', '==', true)
        .get();

      console.log('chatrooms', chatroomList.docs);
      chatroomList.docs.forEach((doc) => {
        console.log(doc);
      });

      return [];
    },
    enabled: isSignedIn && !!userId,
    refetchOnReconnect: true,
    refetchOnWindowFocus: true,
    retry: REQUEST_RETRY_COUNT,
    onError: (error) => {
      if (onError) {
        onError(error);
      }

      Logger.error({
        error: new Error('Failed to fetch chatrooms list', { cause: error }),
      });
    },
    ...options,
  });

  return chatListQuery;
};

export default useChatList;

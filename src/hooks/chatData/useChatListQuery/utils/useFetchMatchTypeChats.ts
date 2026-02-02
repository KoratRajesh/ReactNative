import {
  useChatRoomsV2Query,
  useSignInStatus,
  useUserDetailsQuery,
} from '@hooks';
import { useQuery } from '@tanstack/react-query';
import { MatchActionType } from '@types';
import { Logger, QueryKeyGenerator } from '@utils';
import Constants from 'expo-constants';
import { useMemo } from 'react';

type ChatRoomGroup = {
  topThree: string[];
  count: number;
};

export type MatchTypeChatsModel = {
  Normal: ChatRoomGroup;
  Compliment: ChatRoomGroup;
  Superlike: ChatRoomGroup;
  Poke: ChatRoomGroup;
};

const REQUEST_RETRY_COUNT: number =
  Constants.expoConfig?.extra?.requestRetryCount ?? 1;

const useFetchMatchTypeChats = (params?: {
  onError?: (error: unknown) => void;
}) => {
  const { onError } = params || {};
  const { data: user } = useUserDetailsQuery();
  const { data: chatrooms } = useChatRoomsV2Query();
  const userId = user?.userId ?? '';
  const { isSignedIn } = useSignInStatus();

  //Fetch chatrooms once (initial)
  const fetchChatRooms = async () => {
    console.log('=====>>>@=>FETCH Fetching chatrooms for userId:', userId);
    if (!userId) throw new Error('User not found');

    const result = (chatrooms || []).map((data) => {
      return {
        user_ids: Array.isArray(data.userIds) ? data.userIds : [],
        matchType: data.u1MatchActionType ?? 'NORMAL',
        users: data.users ?? {},
      };
    });

    console.log('=====>>>@=>FETCH Mapped chatrooms count:', result.length);
    return result;
  };

  //Query with caching
  const chatRoomsQuery = useQuery({
    queryKey: QueryKeyGenerator.MatchTypeBasedChats(),
    queryFn: fetchChatRooms,
    enabled: isSignedIn && !!userId,
    staleTime: 1000 * 60 * 5, //5 minutes
    refetchOnMount: false,
    refetchOnReconnect: false,
    refetchOnWindowFocus: false,
    retry: REQUEST_RETRY_COUNT,
    onError: (error) => {
      Logger.error({
        error: new Error(`Failed to fetch match-type chatrooms`),
      });
      onError?.(error);
    },
  });

  //Compute data
  const grouped = useMemo(() => {
    console.log('=====>>>@=>COMPUTE Grouping chatrooms');
    const createGroup = (): ChatRoomGroup => ({ topThree: [], count: 0 });
    const groups: Record<MatchActionType, ChatRoomGroup> = {
      NORMAL: createGroup(),
      COMPLIMENT: createGroup(),
      SUPERLIKE: createGroup(),
      POKE: createGroup(),
    };

    const chatRooms = chatRoomsQuery.data ?? [];

    for (const room of chatRooms) {
      const type = room.matchType ?? 'NORMAL';
      const group = groups[type];
      const otherUserId = room.user_ids.find((id) => id !== userId);

      if (!otherUserId) continue;
      const otherUser = Array.isArray(room.users)
        ? room.users.find((u) => u.user_id === otherUserId)
        : room.users?.[otherUserId];

      if (!otherUser) continue;
      const picData = otherUser.profile_pic_data;
      const urls =
        typeof picData === 'string'
          ? [picData]
          : Array.isArray(picData)
          ? picData
          : [];

      group.topThree.push(...urls.slice(0, 3 - group.topThree.length));
      group.count += 1;
    }

    return groups;
  }, [chatRoomsQuery.data, userId]);

  return {
    data: {
      Normal: grouped.NORMAL,
      Compliment: grouped.COMPLIMENT,
      Superlike: grouped.SUPERLIKE,
      Poke: grouped.POKE,
    },
    isLoading: chatRoomsQuery.isLoading,
  };
};

export default useFetchMatchTypeChats;

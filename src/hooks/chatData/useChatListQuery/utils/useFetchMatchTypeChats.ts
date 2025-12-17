import { useSignInStatus, useUserDetailsQuery } from '@hooks';
import { useQueryClient } from '@providers';
import firestore from '@react-native-firebase/firestore';
import { useQuery } from '@tanstack/react-query';
import { MatchActionType } from '@types';
import { Logger, QueryKeyGenerator } from '@utils';
import Constants from 'expo-constants';
import { useEffect, useMemo, useRef } from 'react';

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
  const userId = user?.userId ?? '';
  const { isSignedIn } = useSignInStatus();
  const queryClient = useQueryClient();

  const prevSnapshotRef = useRef<string>('');

  //Fetch chatrooms once (initial)
  const fetchChatRooms = async () => {
    console.log('=====>>>@=>FETCH Fetching chatrooms for userId:', userId);
    if (!userId) throw new Error('User not found');

    const queryRef = firestore()
      .collection('chatrooms_v2')
      .where('user_ids', 'array-contains', userId)
      .orderBy('created_on', 'desc');

    const snapshot = await queryRef.get();
    console.log('=====>>>>>@=>FETCH Firestore snapshot size:', snapshot.size);

    if (snapshot.empty) return [];

    const result = (snapshot && snapshot.docs ? snapshot.docs : []).map(
      (doc) => {
        const data = doc.data();
        return {
          id: doc.id,
          user_ids: Array.isArray(data.user_ids) ? data.user_ids : [],
          matchType: data.u1_match_action_type ?? 'NORMAL',
          users: data.users ?? {},
        };
      }
    );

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

  //Real-time listener
  useEffect(() => {
    if (!userId || !isSignedIn) return;
    const unsubscribe = firestore()
      .collection('chatrooms_v2')
      .where('user_ids', 'array-contains', userId)
      .onSnapshot((snapshot) => {
        console.log(
          '=====>>>>>@=>LISTENER TRIGGERED Docs count:',
          snapshot.size
        );
        const docs = (snapshot && snapshot.docs ? snapshot.docs : []).map(
          (doc) => doc.data()
        );
        const snapshotHash = JSON.stringify(docs);

        if (snapshotHash === prevSnapshotRef.current) {
          console.log('=====>>>>>@=>LISTENER SKIP No data changes detected');
          return;
        }
        prevSnapshotRef.current = snapshotHash;

        const updatedData = (
          snapshot && snapshot.docs ? snapshot.docs : []
        ).map((doc) => {
          const data = doc.data();
          return {
            id: doc.id,
            user_ids: Array.isArray(data.user_ids) ? data.user_ids : [],
            matchType: data.u1_match_action_type ?? 'NORMAL',
            users: data.users ?? {},
          };
        });

        console.log(
          '=====>>>@=>LISTENER UPDATE Updating cache with',
          updatedData.length,
          'items'
        );
        queryClient.setQueryData(
          QueryKeyGenerator.MatchTypeBasedChats(),
          updatedData
        );
      });

    return () => {
      console.log(
        '=====>>>@=>LISTENER CLEANUP Unsubscribing Firestore listener'
      );
      unsubscribe();
    };
  }, [isSignedIn, userId, queryClient]);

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

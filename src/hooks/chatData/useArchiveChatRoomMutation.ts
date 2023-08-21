import { useMutation, UseMutationOptions } from '@tanstack/react-query';
import Constants from 'expo-constants';
import firestore from '@react-native-firebase/firestore';

import { useAuth } from '../auth';
import { useDatabase, useQueryClient } from '@providers';
import { useUserDetailsQuery } from '../userDetails';

import { Logger, QueryKeyGenerator } from '@utils';
import { reorderChatRoom } from './utils';

import type { ChatRoom } from '@types';
import { archiveChatroomInDB, writeChatroomsToDb } from './useChatListQuery';

const REQUEST_RETRY_COUNT: number =
  Constants.expoConfig?.extra?.requestRetryCount;

type MutationArgs = {
  chatRoomId: ChatRoom['chatRoomId'];
  chatRoomType: 'archived' | 'matchesAndOutreach' | 'friends';
  chatType: 'nonEmpty' | 'empty' | 'both';
};
type Options = Omit<
  UseMutationOptions<void, unknown, MutationArgs, ChatRoom | null>,
  'mutationFn'
>;

const useArchiveChatRoomMutation = ({
  onError,
  onMutate,
  ...options
}: Options = {}) => {
  const authToken = useAuth((auth) => auth.token);
  const queryClient = useQueryClient();
  const database = useDatabase();
  const { data: userId = -1 } = useUserDetailsQuery({
    select: (data) => data.userId,
    notifyOnChangeProps: ['data'],
  });

  const chatMessageMutation = useMutation({
    mutationFn: async ({ chatRoomId, chatRoomType }) => {
      if (!authToken) {
        throw new Error('User not authenticated!');
      }

      const chatRoomQuery = firestore()
        .collection('chatrooms_v2')
        .doc(chatRoomId);
      const roomDataDoc = await chatRoomQuery.get();

      const roomData = roomDataDoc.data();
      if (!roomData) {
        throw new Error(
          'Archive chatroom: failed to query chatroom from Firestore.'
        );
      }

      if (chatRoomType === 'archived') {
        if ('archived' in roomData && Array.isArray(roomData['archived'])) {
          await archiveChatroomInDB({
            archive: false,
            chatroomId: chatRoomId,
            database,
          });
          const updatedArchivedIds = roomData['archived'].filter(
            (roomUserId: number) => roomUserId !== userId
          );

          chatRoomQuery.set({ archived: updatedArchivedIds }, { merge: true });
        }
      } else {
        await archiveChatroomInDB({
          archive: true,
          chatroomId: chatRoomId,
          database,
        });
        if ('archived' in roomData && Array.isArray(roomData['archived'])) {
          if (!roomData['archived'].includes(userId)) {
            chatRoomQuery.set(
              {
                archived: [...roomData['archived'], userId],
              },
              { merge: true }
            );
          }
        } else {
          chatRoomQuery.set({ archived: [userId] }, { merge: true });
        }
      }
    },
    retry: REQUEST_RETRY_COUNT,
    retryDelay: (attempt) => attempt * 1000,
    onMutate: async ({ chatRoomId, chatRoomType, chatType }) => {
      const queryKey = QueryKeyGenerator.ChatRoomList(chatRoomType, chatType);
      await archiveChatroomInDB({
        archive: chatRoomType !== 'archived',
        chatroomId: chatRoomId,
        database,
      });
      let deletedChatRoom: ChatRoom | null = null;
      queryClient.setQueryData<ChatRoom[]>(queryKey, (chatRoomList) => {
        const filteredChatRooms = chatRoomList?.filter((chatRoom) => {
          const isNotTargetChatRoom = chatRoom.chatRoomId !== chatRoomId;

          if (!isNotTargetChatRoom) {
            deletedChatRoom = chatRoom;
          }

          return isNotTargetChatRoom;
        });

        if (chatRoomList?.length !== filteredChatRooms?.length) {
          writeChatroomsToDb({
            database,
            chatrooms: filteredChatRooms ?? [],
            chatListType: chatRoomType,
            queryType: 'nonEmpty',
            userId: userId,
          });

          return filteredChatRooms;
        }
      });

      if (onMutate) {
        onMutate({ chatRoomId, chatRoomType, chatType });
      }

      return deletedChatRoom;
    },
    onError: (error, args, deletedChatRoom) => {
      if (deletedChatRoom) {
        const queryKey = QueryKeyGenerator.ChatRoomList(
          args.chatRoomType,
          'nonEmpty'
        );
        queryClient.setQueryData<ChatRoom[]>(queryKey, (chatRoomList) => {
          if (chatRoomList) {
            const originalChatList = reorderChatRoom(
              deletedChatRoom!,
              chatRoomList
            );
            return originalChatList;
          }
        });
      }

      Logger.error({ error: error as Error });
      if (onError) {
        onError(error, args, deletedChatRoom);
      }
    },
    ...options,
  });

  return chatMessageMutation;
};

export default useArchiveChatRoomMutation;

import {
  sortChatRoomList,
  useChatListQuery,
  useUserDetailsQuery,
} from '@hooks';
import { useEffect, useRef, useState } from 'react';

import { ChatRoom, DBChatroom, MatchChatRoom } from '@types';
import type { Props } from './types';
import TileList from '../TileList';
import {
  DatabaseChangeEvent,
  addDatabaseChangeListener,
  useSQLiteContext,
} from 'expo-sqlite';
import { getChatroomsWithListener } from '@db';
import { constants } from '@foundation';

const filterId = 18868;
const MatchesList = ({ onTilePress }: Props) => {
  useChatListQuery({
    chatListType: 'matchesAndOutreach',
    chatRoomType: 'nonEmpty',
  });

  const [chatrooms, setChatrooms] = useState([] as ChatRoom[]);
  const { data: selfUserId = -1 } = useUserDetailsQuery({
    select: (data) => data.userId,
    notifyOnChangeProps: ['data'],
  });

  const db = useSQLiteContext();
  const timeoutRef = useRef<number | null>(null);

  useEffect(() => {
    const setupChatrooms = async (event: DatabaseChangeEvent | null) => {
      if (event == null || event?.tableName === 'chatrooms') {
        if (timeoutRef.current) {
          clearTimeout(timeoutRef.current);
        }
        timeoutRef.current = setTimeout(async () => {
          try {
            const { chatrooms: initialChatrooms } =
              await getChatroomsWithListener(
                db,
                ['MATCH', 'OUTREACH', 'EXTERNAL', 'REWARDS'],
                false
              );

            const filterChatrooms = (dbChatrooms: DBChatroom[]) => {
              return dbChatrooms
                .map((m) => JSON.parse(m.chatroom as string) as ChatRoom)
                .filter((chatroom) => {
                  // Handle different ChatRoom types - only MatchChatRoom has expireAfter
                  const msLeft =
                    chatroom.type === 'MATCH'
                      ? ((chatroom as MatchChatRoom).expireAfter ??
                          (chatroom?.createdOn ?? 0) +
                            constants.MS_IN_TWO_DAYS) - Date.now()
                      : (chatroom?.createdOn ?? 0) +
                        constants.MS_IN_TWO_DAYS -
                        Date.now();

                  const isDismissed =
                    chatroom.dismissedUserIds?.includes(selfUserId);
                  const hasLastMessage = !!chatroom?.lastMessageDetails;
                  if (msLeft < 0 && !hasLastMessage && isDismissed)
                    return false;
                  if (chatroom.userIds?.includes(filterId)) return false;
                  return true;
                });
            };

            setChatrooms(sortChatRoomList(filterChatrooms(initialChatrooms)));
          } catch (error) {
            console.error('Error setting up chatrooms:', error);
          }
        }, 100);
      }
    };

    setupChatrooms(null);
    const removeListener = addDatabaseChangeListener(setupChatrooms);
    return () => {
      removeListener.remove();
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, [db, selfUserId]);

  return <TileList data={chatrooms} onTilePress={onTilePress} />;
};

export default MatchesList;

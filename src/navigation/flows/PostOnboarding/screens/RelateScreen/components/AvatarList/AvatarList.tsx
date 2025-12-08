import { Show, StyledText } from '@components';
import FastImage from '@d11/react-native-fast-image';
import { sortChatRoomList, useUserDetailsQuery } from '@hooks';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Pressable, View } from 'react-native';

import { getMatchAndFriendChatroomsFromSQLite } from '@db';
import { colors, constants } from '@foundation';
import { ChatRoom, DBChatroom } from '@types';
import {
  DatabaseChangeEvent,
  addDatabaseChangeListener,
  useSQLiteContext,
} from 'expo-sqlite';
import styles from './styles';
import { Props } from './types';

const ITEMS_TO_RENDER = 4;

const AvatarList = ({ onSharePress }: Props) => {
  const { data: userId = 0 } = useUserDetailsQuery({
    select: (data) => data.userId,
  });

  const db = useSQLiteContext();
  const [chatList, setChatList] = useState<ChatRoom[]>([]);
  const timeout = useRef<number | null>(null);
  useEffect(() => {
    const getMatchAndFriendChatrooms = async (
      event: DatabaseChangeEvent | null
    ) => {
      if (event == null || event.tableName === 'chatrooms') {
        if (timeout.current) {
          clearTimeout(timeout.current);
        }
        timeout.current = setTimeout(async () => {
          try {
            const dbChatrooms = await getMatchAndFriendChatroomsFromSQLite(db);
            const filterMatchNotExpired = (chatrooms: DBChatroom[]) => {
              return chatrooms
                .map((m) => JSON.parse(m.chatroom as string) as ChatRoom)
                .filter((chatroom) => {
                  const isVisible =
                    !chatroom?.invisibleToUserIds ||
                    chatroom.invisibleToUserIds.length === 0;
                  if (!isVisible) return false;
                  if (chatroom?.type !== 'MATCH') return true;
                  const msLeft =
                    (chatroom?.expireAfter ??
                      (chatroom?.createdOn ?? 0) + constants.MS_IN_TWO_DAYS) -
                    Date.now();
                  const isDismissed = chatroom.dismissedUserIds?.includes(
                    userId ?? 0
                  );
                  const hasLastMessage = !!chatroom?.lastMessageDetails;
                  if (msLeft < 0 && !hasLastMessage && isDismissed)
                    return false;
                  const isActive = hasLastMessage || msLeft > 0;
                  return isActive;
                });
            };
            setChatList(sortChatRoomList(filterMatchNotExpired(dbChatrooms)));
          } catch (error) {
            console.error('Error fetching chatrooms:', error);
          }
        }, 100);
      }
    };

    getMatchAndFriendChatrooms(null);
    const removeListener = addDatabaseChangeListener(
      getMatchAndFriendChatrooms
    );
    return () => {
      removeListener.remove();
      if (timeout.current) {
        clearTimeout(timeout.current);
      }
    };
  }, [db, userId]);

  const profileUrls: string[] = useMemo(() => {
    // Get the profilePicUrl of each user in the filtered list
    const result: string[] = chatList.slice(0, ITEMS_TO_RENDER).map((room) => {
      const user = room.userList.find((user) => user.userId !== userId);
      return user?.profilePicUrl as string;
    });
    if (chatList.length > ITEMS_TO_RENDER) {
      result[ITEMS_TO_RENDER - 1] = 'extra';
    }
    return result;
  }, [chatList, userId]);

  return (
    <Show when={profileUrls.length > 0}>
      <Pressable style={styles.chatsWrapper} onPress={onSharePress}>
        <StyledText style={styles.shareText} variant="b2-m">
          Share with your matches
        </StyledText>
        <View style={{ flexDirection: 'row', paddingRight: 8 }}>
          {profileUrls.map((item, index) => {
            if (item == 'extra') {
              return (
                <View
                  key={item}
                  style={[
                    styles.avatar,
                    styles.countView,
                    {
                      position: 'relative',
                      left: 8 * (profileUrls.length - index),
                      zIndex: profileUrls.length - index,
                    },
                  ]}
                >
                  <StyledText style={{ color: colors.primary.yaleBlue }}>
                    +{Math.min(9, chatList.length - ITEMS_TO_RENDER + 1)}
                  </StyledText>
                </View>
              );
            }
            return (
              <FastImage
                key={item}
                source={{ uri: item }}
                style={[
                  styles.avatar,
                  {
                    position: 'relative',
                    left: 8 * (profileUrls.length - index),
                    zIndex: profileUrls.length - index,
                  },
                ]}
              />
            );
          })}
        </View>
      </Pressable>
    </Show>
  );
};

export default AvatarList;

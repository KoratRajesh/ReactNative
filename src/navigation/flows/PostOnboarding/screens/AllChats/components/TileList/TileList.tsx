import React, { useCallback, useMemo, useState } from 'react';
import { FlatList, Pressable } from 'react-native';

import { SearchBar } from '@components';
import NoResultsFallback from '../NoResultsFallback';
import { ChatRoomTile, ChatRoomTileDivider } from '../../../../components';

import { useAppAssets, useUserDetailsQuery } from '@hooks';

import { debounce } from '@utils';

import type { Props } from './types';
import type { MatchActionType, UserSentMessage } from '@types';
import { constants } from '@foundation';

const TileList = ({ data, onTilePress }: Props) => {
  const { data: userId = -1 } = useUserDetailsQuery({
    select: (data) => data.userId,
    notifyOnChangeProps: ['data'],
  });

  const { data: icon } = useAppAssets({
    select: (data) => data.other['new-contact-icon'],
  });

  const [searchTerm, setSearchTerm] = useState('');
  const debouncedSetSearchTerm = debounce(
    'setChatRoomSearchTerm',
    setSearchTerm
  );

  const inputChangeHandler = useCallback(
    (text: string) => {
      if (text.length === 0) {
        setSearchTerm('');
      }
      debouncedSetSearchTerm(text);
    },
    [debouncedSetSearchTerm]
  );
  const renderItem = useCallback(
    ({ item: chatRoomDetails }) => {
      const chatroom = chatRoomDetails;
      const otherUser = chatroom.userList.find((user) => {
        return user.userId !== userId;
      });

      const selfUser = chatroom.userList.find((user) => {
        return user.userId === userId;
      });

      let lastMessage: UserSentMessage | null = null;
      if (chatroom.lastMessageDetails) {
        switch (chatroom.lastMessageDetails.type) {
          case 'media':
          case 'mediaReply':
          case 'text':
          case 'textReply':
            lastMessage = chatroom.lastMessageDetails;
        }
      }
      const isMessageSentBySelf = lastMessage?.senderId === userId;
      const pressHandler = () => {
        onTilePress({
          chatRoomId: chatroom.chatRoomId,
          lastMessage: chatroom.lastMessageDetails,
          chatRoomData: chatroom,
          userName: otherUser?.firstName ?? '',
          userId: otherUser?.userId ?? 0,
        });
      };
      const isDeleted =
        (chatroom.invisibleToUserIds?.length ?? 0) > 0 || chatroom.isClosed;
      const usermatchType: MatchActionType | undefined = (
        chatroom as Partial<{ u1MatchActionType: MatchActionType }>
      )?.u1MatchActionType;

      const isExpired: boolean =
        chatRoomDetails?.type === 'MATCH' &&
        !chatRoomDetails?.lastMessageDetails &&
        (chatRoomDetails?.expireAfter ??
          (chatRoomDetails?.createdOn ?? 0) + constants.MS_IN_TWO_DAYS) -
          Date.now() <=
          0;

      return (
        <Pressable onPress={pressHandler}>
          <ChatRoomTile
            createdAtTimestamp={chatroom.createdOn}
            isDeleted={isDeleted}
            isExpired={isExpired}
            isMessageSentBySelf={isMessageSentBySelf}
            lastMessageDetails={lastMessage}
            matchtype={usermatchType}
            name={otherUser?.firstName ?? ''}
            otherUserId={otherUser?.userId ?? 0}
            isUnread={
              (selfUser?.lastReadTime ?? 0) < (lastMessage?.createdAt ?? 0) &&
              !(lastMessage?.senderId === userId)
            }
            profilePicUrl={
              isDeleted ? icon ?? '' : otherUser?.profilePicUrl ?? ''
            }
          />
        </Pressable>
      );
    },
    [icon, onTilePress, userId]
  );
  const filteredData = useMemo(() => {
    return (
      (searchTerm.length > 0
        ? data?.filter((chatRoom) => {
            const chatroomDetails = chatRoom;
            const otherUser = chatroomDetails.userList.find(
              (userData) => userData.userId !== userId
            );
            return otherUser?.firstName
              .toLowerCase()
              .includes(searchTerm.toLowerCase());
          })
        : data) ?? []
    );
  }, [data, searchTerm, userId]);
  return (
    <>
      <SearchBar placeholder="Search" onChangeText={inputChangeHandler} />
      <FlatList
        ItemSeparatorComponent={ChatRoomTileDivider}
        ListEmptyComponent={NoResultsFallback}
        data={filteredData}
        renderItem={renderItem}
        showsVerticalScrollIndicator={false}
        keyExtractor={(item) =>
          item?.chatRoomId?.toString() ?? Date.now().toString()
        }
      />
    </>
  );
};

export default React.memo(TileList);

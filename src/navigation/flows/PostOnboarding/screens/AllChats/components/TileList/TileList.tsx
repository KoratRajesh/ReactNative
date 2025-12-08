import React, { useCallback, useMemo, useState } from 'react';
import { FlatList, Pressable, View } from 'react-native';

import { SearchBar } from '@components';
import { ChatRoomTile, ChatRoomTileDivider } from '../../../../components';
import NoResultsFallback from '../NoResultsFallback';

import { useAppAssets, useUserDetailsQuery } from '@hooks';

import { debounce } from '@utils';

import { constants } from '@foundation';
import type { MatchActionType, UserSentMessage } from '@types';
import { ActivityIndicator } from 'react-native';
import type { Props } from './types';

const TileList = ({
  data,
  onTilePress,
  onSearchTermChange,
  searchTerm,
  onEndReached,
  isLoadingMore,
}: Props) => {
  const { data: userId = -1 } = useUserDetailsQuery({
    select: (data) => data.userId,
    notifyOnChangeProps: ['data'],
  });

  const { data: icon } = useAppAssets({
    select: (data) => data.other['new-contact-icon'],
  });

  const [localSearchTerm, setLocalSearchTerm] = useState('');
  const debouncedSetSearchTerm = debounce(
    'setChatRoomSearchTerm',
    (term: string) => {
      setLocalSearchTerm(term);
      onSearchTermChange?.(term);
    }
  );

  const inputChangeHandler = useCallback(
    (text: string) => {
      if (onSearchTermChange) {
        debouncedSetSearchTerm(text);
        if (text.length === 0) {
          onSearchTermChange('');
        }
      } else {
        if (text.length === 0) {
          setLocalSearchTerm('');
        }
        debouncedSetSearchTerm(text);
      }
    },
    [debouncedSetSearchTerm, onSearchTermChange]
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
    // When parent handles search, use provided data directly.
    if (onSearchTermChange) {
      return data ?? [];
    }
    const effectiveSearchTerm = localSearchTerm;
    return (
      (effectiveSearchTerm.length > 0
        ? data?.filter((chatRoom) => {
            const chatroomDetails = chatRoom;
            const otherUser = chatroomDetails.userList.find(
              (userData) => userData.userId !== userId
            );
            return otherUser?.firstName
              .toLowerCase()
              .includes(effectiveSearchTerm.toLowerCase());
          })
        : data) ?? []
    );
  }, [data, localSearchTerm, onSearchTermChange, userId]);
  return (
    <>
      <SearchBar
        placeholder="Search"
        value={searchTerm ?? localSearchTerm}
        onChangeText={inputChangeHandler}
      />
      <FlatList
        ItemSeparatorComponent={ChatRoomTileDivider}
        ListEmptyComponent={NoResultsFallback}
        data={filteredData}
        renderItem={renderItem}
        showsVerticalScrollIndicator={false}
        ListFooterComponent={
          isLoadingMore ? (
            <View
              style={{
                width: '100%',
                alignItems: 'center',
                justifyContent: 'center',
                height: 60,
              }}
            >
              <ActivityIndicator />
            </View>
          ) : (
            <View style={{ height: 60 }} />
          )
        }
        keyExtractor={(item) =>
          item?.chatRoomId?.toString() ?? Date.now().toString()
        }
        onEndReached={onEndReached}
        onEndReachedThreshold={0.3}
      />
    </>
  );
};

export default React.memo(TileList);

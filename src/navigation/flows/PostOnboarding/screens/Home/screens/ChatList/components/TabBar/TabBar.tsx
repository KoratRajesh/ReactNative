import { useCallback, useEffect, useState } from 'react';
import { Pressable, View } from 'react-native';

import { Show, StyledText } from '@components';

import styles from './styles';

import type { Props } from './types';
import { borderRadii, colors, dimensions } from '@foundation';
import { useChatListQuery, useUserDetailsQuery } from '@hooks';

const TabBar = <T extends string>({
  options,
  initialValue,
  onChange,
}: Props<T>) => {
  const [selectedOption, setSelectedOption] = useState(
    initialValue ?? options[0]
  );

  const [isFriendsUnread, setIsFriendsUnread] = useState(false);

  const [isMatchUnread, setIsMatchUnread] = useState(false);

  const { data: friends } = useChatListQuery({
    chatListType: 'friends',
    chatRoomType: 'both',
  });

  const { data: matches } = useChatListQuery({
    chatListType: 'matchesAndOutreach',
    chatRoomType: 'both',
  });

  const { data: userId } = useUserDetailsQuery({
    select: (data) => data.userId,
    notifyOnChangeProps: ['data'],
  });

  const isFriendChatroomUnread = useCallback(() => {
    if (!friends) return false;
    for (const chatroom of friends) {
      if (chatroom) {
        const parsedChatroom = chatroom;
        const lastMessageDetails = parsedChatroom.lastMessageDetails;
        const users = parsedChatroom.userList;
        const user = users.find((user) => user.userId === userId);
        const lastReadTime = user?.lastReadTime ?? 0;
        const archived = parsedChatroom.archived;

        if (
          parsedChatroom.isDeleted ||
          lastMessageDetails?.type === 'memeDrop' ||
          archived?.includes(userId ?? 0)
        )
          continue;

        if (
          (!!lastMessageDetails &&
            lastMessageDetails.createdAt > lastReadTime &&
            lastMessageDetails.senderId !== userId) ||
          lastReadTime === 0
        )
          return true;
      }
    }
    return false;
  }, [friends, userId]);

  const isMatchChatroomUnread = useCallback(() => {
    if (!matches) return false;
    for (const chatroom of matches) {
      if (chatroom) {
        const parsedChatroom = chatroom;
        const lastMessageDetails = parsedChatroom.lastMessageDetails;
        const users = parsedChatroom.userList;
        const user = users.find((user) => user.userId === userId);
        const lastReadTime = user?.lastReadTime ?? 0;
        const archived = parsedChatroom.archived;

        if (
          parsedChatroom.isDeleted ||
          lastMessageDetails?.type === 'memeDrop' ||
          archived?.includes(userId ?? 0)
        )
          continue;

        if (
          (!!lastMessageDetails &&
            lastMessageDetails.createdAt > lastReadTime &&
            lastMessageDetails.senderId !== userId) ||
          lastReadTime === 0
        )
          return true;
      }
    }
    return false;
  }, [matches, userId]);

  useEffect(() => {
    setIsMatchUnread(isMatchChatroomUnread());
    setIsFriendsUnread(isFriendChatroomUnread());
  }, [userId, friends, matches, isMatchChatroomUnread, isFriendChatroomUnread]);

  useEffect(() => {
    setSelectedOption(initialValue ?? ('Matches' as T));
  }, [initialValue]);

  const changeSelectedOption = (newSelectedOption: T) => {
    setSelectedOption(newSelectedOption);
    if (onChange) {
      onChange(newSelectedOption);
    }
  };

  const renderedOptions = options.map((option) => {
    const isSelected = option === selectedOption;
    const pressHandler = () => changeSelectedOption(option);

    return (
      <Pressable key={option} style={styles.chip} onPress={pressHandler}>
        <View
          style={{
            flexDirection: 'row',
            gap: 8,
            alignItems: 'center',
          }}
        >
          <StyledText
            variant={isSelected ? 'b2-b' : 'b2-m'}
            style={
              isSelected ? styles.selectedChipText : { color: colors.onyx }
            }
          >
            {option}
          </StyledText>
          <Show when={isFriendsUnread ? option === 'Friends' : false}>
            <View
              style={{
                backgroundColor: colors.cinnabarRed,
                top: 1,
                height: dimensions[2],
                width: dimensions[2],
                borderRadius: borderRadii['full'],
              }}
            />
          </Show>
          <Show when={isMatchUnread ? option === 'Matches' : false}>
            <View
              style={{
                backgroundColor: colors.cinnabarRed,
                top: 1,
                height: dimensions[2],
                width: dimensions[2],
                borderRadius: borderRadii['full'],
              }}
            />
          </Show>
        </View>
        <Show when={isSelected}>
          <View style={styles.selectedChipBar} />
        </Show>
      </Pressable>
    );
  });

  return <View style={styles.wrapper}>{renderedOptions}</View>;
};

export default TabBar;

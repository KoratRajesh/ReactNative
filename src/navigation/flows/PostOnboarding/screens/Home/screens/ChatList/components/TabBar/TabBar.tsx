import { useEffect, useState } from 'react';
import { Pressable, View } from 'react-native';

import { Show, StyledText } from '@components';

import styles from './styles';

import type { Props } from './types';
import { borderRadii, colors, dimensions } from '@foundation';
import { useChatListQuery, useUserDetailsQuery } from '@hooks';
import {
  checkIfAnyFriendChatroomIsUnread,
  checkIfAnyMatchChatroomIsUnread,
} from '@hooks/chatData/useChatListQuery/utils/dbUtils';
import { useDatabase } from '@providers';

const TabBar = <T extends string>({
  options,
  initialValue,
  onChange,
}: Props<T>) => {
  const [selectedOption, setSelectedOption] = useState(
    initialValue ?? options[0]
  );

  const database = useDatabase();

  const [isFriendsUnread, setIsFriendsUnread] = useState(false);

  const [isMatchUnread, setIsMatchUnread] = useState(false);

  const { data: friendsEmpty } = useChatListQuery({
    chatListType: 'friends',
    chatRoomType: 'empty',
  });

  const { data: friendsNonEmpty } = useChatListQuery({
    chatListType: 'friends',
    chatRoomType: 'nonEmpty',
  });

  const { data: matches } = useChatListQuery({
    chatListType: 'matchesAndOutreach',
    chatRoomType: 'nonEmpty',
  });

  const { data: matchesEmpty } = useChatListQuery({
    chatListType: 'matchesAndOutreach',
    chatRoomType: 'empty',
  });

  const { data: userId } = useUserDetailsQuery({
    select: (data) => data.userId,
    notifyOnChangeProps: ['data'],
  });

  useEffect(() => {
    checkIfAnyFriendChatroomIsUnread({ database, userId }).then((isUnread) => {
      setIsFriendsUnread(isUnread);
    });
    checkIfAnyMatchChatroomIsUnread({ database, userId }).then((isUnread) => {
      setIsMatchUnread(isUnread);
    });
  }, [userId, friendsEmpty, friendsNonEmpty, database, matches, matchesEmpty]);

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

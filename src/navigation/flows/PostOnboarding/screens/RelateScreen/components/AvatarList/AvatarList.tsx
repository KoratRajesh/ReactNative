import { Pressable, View } from 'react-native';
import { useMemo } from 'react';
import FastImage from 'react-native-fast-image';
import { useChatListQuery, useUserDetailsQuery } from '@hooks';
import { Show, StyledText } from '@components';

import styles from './styles';
import { Props } from './types';
import { colors } from '@foundation';

const ITEMS_TO_RENDER = 4;

const AvatarList = ({ onSharePress }: Props) => {
  const { data: userId = 0 } = useUserDetailsQuery({
    select: (data) => data.userId,
  });
  const { data: list = [] } = useChatListQuery({
    chatListType: 'matchesAndOutreach',
    chatRoomType: 'both',
  });
  const { data: friendsList = [] } = useChatListQuery({
    chatListType: 'friends',
    chatRoomType: 'both',
  });
  const combinedList = useMemo(() => {
    return [...new Set([...list, ...friendsList])];
  }, [list, friendsList]);

  const profileUrls: string[] = useMemo(() => {
    const filteredList = combinedList
      .filter(
        (room) =>
          room.type !== 'OUTREACH' && !(room.invisibleToUserIds?.length ?? 0)
      )
      .sort((first, second) => {
        const firstRoomTimestamp: number =
          first.lastMessageDetails?.updatedAt ?? first.createdOn;
        const secondRoomTimestamp: number =
          second.lastMessageDetails?.updatedAt ?? second.createdOn;

        return secondRoomTimestamp - firstRoomTimestamp;
      });

    // Get the profilePicUrl of each user in the filtered list
    const result: string[] = filteredList
      .slice(0, ITEMS_TO_RENDER)
      .map((room) => {
        const user = room.userList.find((user) => user.userId !== userId);
        return user?.profilePicUrl as string;
      });
    if (combinedList.length > ITEMS_TO_RENDER) {
      result[ITEMS_TO_RENDER - 1] = 'extra';
    }
    return result;
  }, [combinedList, userId]);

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
                  <StyledText style={{ color: colors.blueTypo }}>
                    +
                    {Math.min(
                      9,
                      combinedList.filter((room) => room.type !== 'OUTREACH')
                        .length - ITEMS_TO_RENDER
                    )}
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

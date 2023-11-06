import { Pressable, View } from 'react-native';
import { useMemo } from 'react';
import FastImage from 'react-native-fast-image';
import { useChatListQuery, useUserDetailsQuery } from '@hooks';
import { Show, StyledText } from '@components';

import styles from './styles';
import { Props } from './types';
import { colors } from '@foundation';

const AvatarList = ({ onSharePress }: Props) => {
  const { data: userId = 0 } = useUserDetailsQuery({
    select: (data) => data.userId,
  });
  const { data: list = [] } = useChatListQuery({
    chatListType: 'matchesAndOutreach',
    chatRoomType: 'both',
  });
  const profileUrls = useMemo(() => {
    const localList = list.sort((first, second) => {
      const firstRoomTimestamp =
        first.lastMessageDetails?.updatedAt ?? first.createdOn;
      const secondRoomTimestamp =
        second.lastMessageDetails?.updatedAt ?? second.createdOn;

      return secondRoomTimestamp - firstRoomTimestamp;
    });
    return localList
      .map((item) => {
        return item.userList.find((user) => user.userId !== userId)
          ?.profilePicUrl;
      })
      .slice(0, 3);
  }, [list, userId]);

  return (
    <Show when={profileUrls.length > 0}>
      <Pressable style={styles.chatsWrapper} onPress={onSharePress}>
        <StyledText style={styles.shareText} variant="b2-m">
          Share with your matches
        </StyledText>
        <View style={{ flexDirection: 'row' }}>
          {[...profileUrls, 'extra'].map((item, index) => {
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
                    +{Math.min(9, list.length)}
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

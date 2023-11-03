import { View } from 'react-native';
import { useMemo } from 'react';
import { useChatListQuery, useUserDetailsQuery } from '@hooks';
import { Show, StyledText } from '@components';
import FastImage from 'react-native-fast-image';
import styles from './styles';

const AvatarList = () => {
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
      .slice(0, 4);
  }, [list, userId]);

  return (
    <Show when={profileUrls.length > 0}>
      <View style={styles.chatsWrapper}>
        <StyledText style={styles.shareText}>
          Share with your matches
        </StyledText>
        <View style={{ flexDirection: 'row' }}>
          {profileUrls.map((item, index) => {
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
      </View>
    </Show>
  );
};

export default AvatarList;

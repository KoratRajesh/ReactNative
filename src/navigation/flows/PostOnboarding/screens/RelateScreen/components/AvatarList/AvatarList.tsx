import { Pressable, View } from 'react-native';
import { useMemo } from 'react';
import FastImage from 'react-native-fast-image';
import { ImpactFeedbackStyle, impactAsync } from 'expo-haptics';
import { useChatListQuery, useUserDetailsQuery } from '@hooks';
import { Show, StyledText } from '@components';

import styles from './styles';
import { useMemeShareSheet } from '../../../Home/screens/MemeSwipe/providers';
import { Props } from './types';

const AvatarList = ({ memeInfo }: Props) => {
  const { showSheet: showMemeShareSheet } = useMemeShareSheet();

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
      <Pressable
        style={styles.chatsWrapper}
        onPress={() => {
          impactAsync(ImpactFeedbackStyle.Medium);
          showMemeShareSheet({
            id: memeInfo.id,
            screen: 'relate',
            shareUrl: memeInfo.uri,
            type: memeInfo.contentType,
          });
        }}
      >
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
      </Pressable>
    </Show>
  );
};

export default AvatarList;

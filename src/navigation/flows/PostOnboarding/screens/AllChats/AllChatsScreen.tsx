import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  BackWithShaftIcon,
  ScreenFrame,
  Show,
  StyledText,
  TopNavIconButton,
} from '@components';
import { FriendsList, MatchesList } from './components';

import styles from './styles';
import { colors, dimensions } from '@foundation';

import type { Props } from './types';
import type { ChatRoom, DateStampMessage, Message } from '@types';

const AllChatsScreen = ({ navigation, route }: Props) => {
  const isFriendsChatList = route?.params?.type === 'friends';

  const { top } = useSafeAreaInsets();
  const wrapperStyle = { paddingTop: Math.max(top, dimensions[12]) };

  const navigateToPrevScreen = () => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    }
  };

  const navigateToChatScreen = (data: {
    chatRoomId: ChatRoom['chatRoomId'];
    lastMessage?: Exclude<Message, DateStampMessage> | null;
  }) => {
    navigation.navigate('ChatMessages', {
      screen: 'NonCSChatMessagesList',
      params: {
        chatRoomId: data.chatRoomId,
        lastMessage: data.lastMessage,
      },
    });
  };

  return (
    <ScreenFrame colors={[colors.divider2, colors.divider2]}>
      <View style={[styles.wrapper, wrapperStyle]}>
        <View style={styles.header}>
          <TopNavIconButton
            icon={<BackWithShaftIcon />}
            onPress={navigateToPrevScreen}
          />
          <View style={styles.headingWrapper}>
            <StyledText variant="h2">All Conversations</StyledText>
          </View>
        </View>

        <View style={styles.card}>
          <Show
            fallback={<MatchesList onTilePress={navigateToChatScreen} />}
            when={isFriendsChatList}
          >
            <FriendsList onTilePress={navigateToChatScreen} />
          </Show>
        </View>
      </View>
    </ScreenFrame>
  );
};

export default AllChatsScreen;

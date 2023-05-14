import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  BackWithShaftIcon,
  IconButton,
  OutlinedText,
  ScreenFrame,
  Show,
} from '@components';
import { FriendsList, MatchesList } from './components';

import styles from './styles';
import { dimensions } from '@foundation';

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
    <ScreenFrame>
      <View style={[styles.wrapper, wrapperStyle]}>
        <View style={styles.header}>
          <IconButton
            icon={<BackWithShaftIcon />}
            size="md"
            onPress={navigateToPrevScreen}
          />
          <View style={styles.headingWrapper}>
            <OutlinedText shadowVariant="sm" variant="h2-pro">
              All Conversations
            </OutlinedText>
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

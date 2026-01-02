import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  BackWithShaftIcon,
  OutlinedText,
  ScreenFrame,
  Show,
  TopNavIconButton,
} from '@components';
import { FriendsList, MatchesList } from './components';

import { constants, dimensions } from '@foundation';
import styles from './styles';

import ModalWrapper from '@components/oasis/ModalWrapper';
import { useIsFocused } from '@react-navigation/native';
import type { ChatRoom, DateStampMessage, Message } from '@types';
import { useState } from 'react';
import RematchUserDeleteModal from '../Home/screens/ChatList/tabs/Matches/components/RematchUserDeleteModal';
import type { Props } from './types';

const AllChatsScreen = ({ navigation, route }: Props) => {
  const isFriendsChatList = route?.params?.type === 'friends';
  const [showDeleteUserModal, setShowDeleteUserModal] = useState(false);
  const isFocused = useIsFocused();
  const [userName, setUserName] = useState('');

  const { top } = useSafeAreaInsets();
  const wrapperStyle = { paddingTop: Math.max(top, dimensions[12]) };

  const navigateToPrevScreen = () => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    }
  };
  const onUserDeleted = () => {
    setShowDeleteUserModal(true);
  };

  const navigateToChatScreen = (data: {
    chatRoomId: ChatRoom['chatRoomId'];
    lastMessage?: Exclude<Message, DateStampMessage> | null;
    chatRoomData?: ChatRoom;
    userName?: string;
    userId?: number;
  }) => {
    const chatData = data?.chatRoomData;
    if (chatData && chatData.type === 'MATCH') {
      const isDeleted =
        (chatData.invisibleToUserIds?.length ?? 0) > 0 || chatData.isClosed;
      const expiryAt =
        chatData?.expireAfter ??
        (chatData?.createdOn ?? 0) + constants.MS_IN_TWO_DAYS;
      const msLeft = expiryAt - Date.now();
      const hasMessage = !!chatData?.lastMessageDetails;
      const isExpired = !hasMessage && msLeft <= 0;
      setUserName(data.userName ?? '');
      if (!isDeleted && isExpired) {
        navigation.navigate('MatchProfile', {
          chatRoomId: data.chatRoomId,
          userId: data.userId ?? -1,
          showRematch: true,
          name: data.userName ?? '',
          lastMessage: chatData?.lastMessageDetails,
          createdOn: chatData?.createdOn,
          usermatchType: chatData?.u1MatchActionType,
          showDeletedModal: onUserDeleted,
        });
      } else {
        navigation.navigate('ChatMessages', {
          screen: 'NonCSChatMessagesList',
          params: {
            chatRoomId: data.chatRoomId,
            lastMessage: data.lastMessage,
          },
        });
      }
    } else {
      navigation.navigate('ChatMessages', {
        screen: 'NonCSChatMessagesList',
        params: {
          chatRoomId: data.chatRoomId,
          lastMessage: data.lastMessage,
        },
      });
    }
  };

  return (
    <ScreenFrame>
      <View style={[styles.wrapper, wrapperStyle]}>
        <View style={styles.header}>
          <TopNavIconButton
            icon={<BackWithShaftIcon />}
            hitSlop={{
              top: dimensions[2],
              bottom: dimensions[2],
              left: dimensions[2],
              right: dimensions[2],
            }}
            onPress={navigateToPrevScreen}
          />
          <View style={styles.headingWrapper}>
            <OutlinedText variant="h2-pro">All chats</OutlinedText>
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
      <ModalWrapper
        statusBarTranslucent
        transparent
        animationType="fade"
        visible={showDeleteUserModal ? isFocused : false}
      >
        <RematchUserDeleteModal
          name={userName}
          onDismiss={() => {
            setShowDeleteUserModal(false);
          }}
        />
      </ModalWrapper>
    </ScreenFrame>
  );
};

export default AllChatsScreen;

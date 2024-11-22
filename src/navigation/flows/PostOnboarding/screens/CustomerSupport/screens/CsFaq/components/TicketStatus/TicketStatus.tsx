import { Pressable, View } from 'react-native';
import FastImage from 'react-native-fast-image';
import { useEffect, useMemo, useState } from 'react';
import firestore from '@react-native-firebase/firestore';

import {
  useCsChatRoomDetailsQuery,
  useCSChatRoomIdQuery,
  useAppAssets,
  useUserDetailsQuery,
} from '@hooks';
import { Show, StyledText } from '@components';
import { colors } from '@foundation';
import { TicketStatus as TicketStatusType } from '@types';

import styles from './styles';
import { useNavigation } from '@react-navigation/native';
import { CsFaqNavigationProp } from '../../types';
import { OpenTicketStatusProps } from './types';

const TicketStatus = () => {
  const { data: csChatRoomId } = useCSChatRoomIdQuery();
  const navigation = useNavigation<CsFaqNavigationProp>();
  const { data: appAssets } = useAppAssets({ select: (data) => data.other });

  const booUri = appAssets ? appAssets['schmooze-boo-dp'] : '';

  const { data: csChatRoomDetails } = useCsChatRoomDetailsQuery({
    roomId: csChatRoomId ?? '',
  });

  const hasEverOpenedTickets = useMemo(() => {
    if (!csChatRoomDetails) return false;
    if (!csChatRoomDetails.queryStatus) return false;
    return true;
  }, [csChatRoomDetails]);

  const navigateToChat = () => {
    navigation.navigate('ChatMessages', {
      screen: 'CSChatMessagesList',
    });
  };

  return (
    <View style={{ gap: 16 }}>
      <Show when={hasEverOpenedTickets}>
        <StyledText style={{ paddingHorizontal: 16 }} variant="h4">
          Recent Messages
        </StyledText>
      </Show>
      <Pressable
        disabled={!hasEverOpenedTickets}
        style={[
          styles.ticketStatusWrapper,
          hasEverOpenedTickets ? styles.openWrapper : null,
        ]}
        onPress={navigateToChat}
      >
        {hasEverOpenedTickets ? (
          <OpenTicketStatus
            booUri={booUri}
            lastMessage={csChatRoomDetails?.lastMessageDetails}
            queryStatus={csChatRoomDetails?.queryStatus}
          />
        ) : (
          <ClosedTicketStatus />
        )}
      </Pressable>
    </View>
  );
};

const ClosedTicketStatus = () => {
  return (
    <View style={styles.closeTicketStatusText}>
      <FastImage
        source={require('@images/customer-support/ticket-empty.webp')}
        style={styles.closeTicketImage}
      />
      <StyledText variant="b2-m">No open tickets!</StyledText>
    </View>
  );
};

const OpenTicketStatus = ({
  booUri,
  lastMessage,
  queryStatus,
}: OpenTicketStatusProps) => {
  const { data: userId } = useUserDetailsQuery({
    select: (data) => data.userId,
  });
  const [isUnread, setIsUnread] = useState(false);
  const { data: chatroomid } = useCSChatRoomIdQuery();
  const { data: userData } = useUserDetailsQuery({});

  const isSentBySelf = userId === lastMessage?.senderId;
  const lastMessageLabel = useMemo(() => {
    if (!lastMessage) return '';
    switch (lastMessage.type) {
      case 'media':
      case 'mediaReply':
        return lastMessage.content[0].type === 'gif'
          ? 'GIF'
          : lastMessage.content[0].type === 'video'
          ? 'Video'
          : 'Photo';
        break;
      case 'text':
      case 'textReply':
        return lastMessage.content.replace(/(\r\n|\n|\r)/gm, '');
      default:
        return '';
    }
  }, [lastMessage]);
  const mediaTypes = ['media', 'mediaReply'];
  const isMediaMessage = lastMessage
    ? mediaTypes.includes(lastMessage.type)
    : false;

  useEffect(() => {
    const query = firestore()
      .collection('support-chatrooms_v2')
      .doc(chatroomid);

    const unsubscribe = query.onSnapshot((doc) => {
      const chatroom = doc.data();

      if (chatroom) {
        const lastMessageDetails = chatroom.last_message_details;
        const users = chatroom.users;
        const user = users?.find((user) => user.user_id === userData?.userId);
        const lastReadTime = user?.last_read_time ?? 0;

        if (
          !!lastMessageDetails &&
          lastMessageDetails.created_at > lastReadTime &&
          lastMessageDetails.sender_id !== userData?.userId
        ) {
          setIsUnread(true);
        } else {
          setIsUnread(false);
        }
      }
    });
    return () => {
      unsubscribe();
    };
  }, [chatroomid, userData?.userId]);

  return (
    <View style={styles.openInnerWrapper}>
      <View>
        <FastImage source={{ uri: booUri }} style={styles.booLogo} />
        <Show when={isUnread}>
          <View style={styles.unreadIndicator} />
        </Show>
      </View>
      <View>
        <StyledText variant="h4">Schmooze support</StyledText>
        <View style={styles.row}>
          <Show when={isSentBySelf}>
            <FastImage
              source={require('@images/chat-list-screen/reply-icon.webp')}
              style={styles.replyIcon}
            />
          </Show>
          <Show when={isMediaMessage}>
            <FastImage
              source={require('@images/common/image-icon.webp')}
              style={styles.replyIcon}
            />
          </Show>
          <StyledText numberOfLines={1} style={{ flex: 1 }} variant="b2-m">
            {lastMessageLabel}
          </StyledText>
        </View>
      </View>
      <View style={styles.chipWrapper}>
        <StatusChip type={queryStatus} />
      </View>
    </View>
  );
};

const StatusChip = ({ type }: { type?: TicketStatusType }) => {
  return (
    <View
      style={[
        styles.chip,
        {
          backgroundColor:
            type === 'RESOLVED'
              ? colors.semantics.cinnamonRedRed_2
              : colors.semantics.aquaGreenGreen_2,
        },
      ]}
    >
      <StyledText variant="c1-m">
        {type === 'RESOLVED' ? 'Closed' : 'Open'}
      </StyledText>
    </View>
  );
};

export default TicketStatus;

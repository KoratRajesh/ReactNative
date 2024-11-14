import { StyledText } from '@components';
import { View } from 'react-native';
import FastImage from 'react-native-fast-image';

import {
  useCsChatRoomDetailsQuery,
  useCSChatRoomIdQuery,
  useAppAssets,
} from '@hooks';

import styles from './styles';
import { useMemo } from 'react';
import { dimensions } from '@foundation';
import { LastMessageDetails } from '@types';
const TicketStatus = () => {
  const { data: csChatRoomId } = useCSChatRoomIdQuery();
  const { data: appAssets } = useAppAssets({ select: (data) => data.other });
  console.log('appAssets', appAssets?.Schmooze_stories, dimensions[0]);
  const booUri =
    'https://drogon.schmooze.tech/v1/third-party/s3/schmooze-media/chat_circular-boo.png';
  // const booUri = appAssets ? appAssets['schmooze-boo'] : '';

  const { data: csChatRoomDetails } = useCsChatRoomDetailsQuery({
    roomId: csChatRoomId ?? '',
  });

  const hasOpenTickets = useMemo(() => {
    if (!csChatRoomDetails) return false;
    if (!csChatRoomDetails.lastMessageDetails) return false;
    return csChatRoomDetails.lastMessageDetails.senderId !== 0;
  }, [csChatRoomDetails]);

  return (
    <View
      style={[
        styles.ticketStatusWrapper,
        hasOpenTickets ? styles.openWrapper : null,
      ]}
    >
      {hasOpenTickets ? (
        <OpenTicketStatus
          booUri={booUri}
          lastMessage={csChatRoomDetails?.lastMessageDetails}
        />
      ) : (
        <ClosedTicketStatus />
      )}
    </View>
  );
};

export default TicketStatus;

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
}: {
  booUri: string;
  lastMessage?: LastMessageDetails;
}) => {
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
  // const mediaTypes = ['media', 'mediaReply'];
  // const isMediaMessage = lastMessage && mediaTypes.includes(lastMessage.type);
  return (
    <View style={styles.openInnerWrapper}>
      <FastImage source={{ uri: booUri }} style={styles.booLogo} />
      <View>
        <StyledText variant="h4">Schmooze support</StyledText>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
          <StyledText variant="b2-m">{lastMessageLabel}</StyledText>
        </View>
      </View>
    </View>
  );
};

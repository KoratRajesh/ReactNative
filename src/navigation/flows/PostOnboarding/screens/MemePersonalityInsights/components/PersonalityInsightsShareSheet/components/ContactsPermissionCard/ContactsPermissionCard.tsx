import { View } from 'react-native';

import FastImage from '@d11/react-native-fast-image';
import { ForwardIcon, StyledText, TextButton } from '@components';

import {
  sortChatRoomList,
  useChatListQuery,
  useUserDetailsQuery,
} from '@hooks';

import styles from './styles';
import { constants, dimensions } from '@foundation';

import type { Props } from './types';
import { AnalyticsManager, EventEnum } from '@managers';
import { useMemo } from 'react';
import { useContactsPermission } from '@navigation/flows/PostOnboarding/screens/Home/screens/MemeSwipe/hooks';

const ContactsPermissionCard = ({ onSharePress }: Props) => {
  const { data: userId } = useUserDetailsQuery({
    select: (data) => data.userId,
    notifyOnChangeProps: ['data'],
  });

  const { data: matchChatrooms = [] } = useChatListQuery({
    chatListType: 'matchesAndOutreach',
    chatRoomType: 'nonEmpty',
  });
  const { data: friendChatrooms = [] } = useChatListQuery({
    chatListType: 'friends',
    chatRoomType: 'nonEmpty',
  });

  const chatList = useMemo(
    () =>
      sortChatRoomList(
        [...matchChatrooms, ...friendChatrooms].filter((chatroom) => {
          const isVisible =
            !chatroom?.invisibleToUserIds ||
            chatroom.invisibleToUserIds.length === 0;
          if (!isVisible) return false;
          if (chatroom?.type !== 'MATCH') return true;
          const msLeft =
            ((chatroom as { expireAfter?: number })?.expireAfter ??
              (chatroom?.createdOn ?? 0) + constants.MS_IN_TWO_DAYS) -
            Date.now();
          const isDismissed = chatroom.dismissedUserIds?.includes(userId);
          const hasLastMessage = !!chatroom?.lastMessageDetails;
          if (msLeft < 0 && !hasLastMessage && isDismissed) return false;
          return hasLastMessage || msLeft > 0;
        })
      ),
    [matchChatrooms, friendChatrooms, userId]
  );

  const hasNoChats = chatList.length === 0;

  const { permissionStatus, requestPermission } = useContactsPermission();

  const isBlueCardVisible = hasNoChats || permissionStatus !== 'GRANTED';

  let desc = '';
  let buttonLabel = '';
  switch (permissionStatus) {
    case 'NOT_PROMPTED':
    case 'PROMPTED':
      buttonLabel = 'Allow access';
      desc = 'We need contacts access to share memes to your friends!';
      break;
    case 'DENIED':
      buttonLabel = 'Open Settings';
      desc = 'We need contacts access to share memes to your friends!';
      break;
    case 'GRANTED':
      buttonLabel = 'Share';
      desc = 'Friends are waiting for memes, share laughs in one click.';
      break;
  }

  const pressHandler = () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.ShareBottomSheet,
      eventName: buttonLabel,
    });
    if (permissionStatus === 'GRANTED') {
      onSharePress();
    } else {
      requestPermission();
    }
  };

  return (
    <View
      style={[
        styles.wrapper,
        isBlueCardVisible ? styles.blueWrapper : styles.shadowWrapper,
      ]}
    >
      <View style={styles.infoWrapper}>
        <View style={styles.infoContentWrapper}>
          <StyledText style={styles.title} variant="h4">
            Share with your friends
          </StyledText>
          <StyledText style={styles.description} variant="b2-m">
            {desc}
          </StyledText>
        </View>
        <FastImage
          resizeMode="contain"
          style={styles.inviteImage}
          source={
            isBlueCardVisible
              ? require('@images/meme-swipe-screen/share-friends.webp')
              : require('@images/meme-swipe-screen/invite-friends.webp')
          }
        />
      </View>
      <TextButton
        colorScheme="blue"
        icon={<ForwardIcon size={dimensions[3]} />}
        label={buttonLabel}
        size="lg"
        onPress={pressHandler}
      />
    </View>
  );
};

export default ContactsPermissionCard;

import { View } from 'react-native';

import FastImage from '@d11/react-native-fast-image';
import { ForwardIcon, StyledText, TextButton } from '@components';

import { sortChatRoomList, useUserDetailsQuery } from '@hooks';

import styles from './styles';
import { constants, dimensions } from '@foundation';

import type { Props } from './types';
import { AnalyticsManager, EventEnum } from '@managers';
// import { useRealm } from '@realm/react';
import { useEffect, useState } from 'react';
import { ChatRoom } from '@types';
import { useContactsPermission } from '@navigation/flows/PostOnboarding/screens/Home/screens/MemeSwipe/hooks';

const ContactsPermissionCard = ({ onSharePress }: Props) => {
  const [chatList, setChatList] = useState<ChatRoom[]>();
  const realm = null; //useRealm();
  const { data: userId } = useUserDetailsQuery({
    select: (data) => data.userId,
    notifyOnChangeProps: ['data'],
  });

  /*useEffect(() => {
    const messageObject = realm.objects('Chatroom');
    const filteredObjects = messageObject.filtered(
      'type IN $0  AND isArchived != true AND isDeleted != true',
      ['MATCH', 'FRIEND']
    );
    const filterMatchNotExpired = (objects) => {
      return objects
        .map((m) => JSON.parse(m.chatroom as string) as ChatRoom)
        .filter((chatroom) => {
          const isVisible =
            !chatroom?.invisibleToUserIds ||
            chatroom.invisibleToUserIds.length === 0;
          if (!isVisible) return false;
          if (chatroom?.type !== 'MATCH') return true;
          const msLeft =
            (chatroom?.expireAfter ??
              (chatroom?.createdOn ?? 0) + constants.MS_IN_TWO_DAYS) -
            Date.now();
          const isDismissed = chatroom.dismissedUserIds?.includes(userId);
          const hasLastMessage = !!chatroom?.lastMessageDetails;
          if (msLeft < 0 && !hasLastMessage && isDismissed) return false;
          const isActive = hasLastMessage || msLeft > 0;
          return isActive;
        });
    };
    setChatList(sortChatRoomList(filterMatchNotExpired(filteredObjects)));
    filteredObjects.addListener((collection) => {
      setChatList(sortChatRoomList(filterMatchNotExpired(collection)));
    });
    return () => {
      filteredObjects.removeAllListeners();
    };
  }, [realm, userId]);*/

  const hasNoChats = chatList?.length === 0;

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

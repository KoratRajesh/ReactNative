import { View } from 'react-native';

import { ForwardIcon, StyledText, TextButton } from '@components';
import FastImage from '@d11/react-native-fast-image';

import { sortChatRoomList, useUserDetailsQuery } from '@hooks';

import { constants, dimensions } from '@foundation';
import styles from './styles';

import { getMatchAndFriendChatroomsFromSQLite } from '@db';
import { AnalyticsManager, EventEnum } from '@managers';
import { useContactsPermission } from '@navigation/flows/PostOnboarding/screens/Home/screens/MemeSwipe/hooks';
import { ChatRoom, DBChatroom } from '@types';
import {
  DatabaseChangeEvent,
  addDatabaseChangeListener,
  useSQLiteContext,
} from 'expo-sqlite';
import { useEffect, useRef, useState } from 'react';
import type { Props } from './types';

const ContactsPermissionCard = ({ onSharePress }: Props) => {
  const [chatList, setChatList] = useState<ChatRoom[]>();
  const db = useSQLiteContext();
  const { data: userId } = useUserDetailsQuery({
    select: (data) => data.userId,
    notifyOnChangeProps: ['data'],
  });
  const timeout = useRef<number | null>(null);
  useEffect(() => {
    const getMatchAndFriendChatrooms = async (
      event: DatabaseChangeEvent | null
    ) => {
      if (event == null || event.tableName === 'chatrooms') {
        if (timeout.current) {
          clearTimeout(timeout.current);
        }
        timeout.current = setTimeout(async () => {
          try {
            const dbChatrooms = await getMatchAndFriendChatroomsFromSQLite(db);
            const filterMatchNotExpired = (chatrooms: DBChatroom[]) => {
              return chatrooms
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
                  const isDismissed = chatroom.dismissedUserIds?.includes(
                    userId ?? 0
                  );
                  const hasLastMessage = !!chatroom?.lastMessageDetails;
                  if (msLeft < 0 && !hasLastMessage && isDismissed)
                    return false;
                  const isActive = hasLastMessage || msLeft > 0;
                  return isActive;
                });
            };
            setChatList(sortChatRoomList(filterMatchNotExpired(dbChatrooms)));
          } catch (error) {
            console.error('Error fetching chatrooms:', error);
          }
        }, 100);
      }
    };

    getMatchAndFriendChatrooms(null);
    const removeListener = addDatabaseChangeListener(
      getMatchAndFriendChatrooms
    );
    return () => {
      removeListener.remove();
      if (timeout.current) {
        clearTimeout(timeout.current);
      }
    };
  }, [db, userId]);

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

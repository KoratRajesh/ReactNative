import { SearchIcon, Show, StyledText } from '@components';
import { useAppAssets, useChatListQuery, useUserDetailsQuery } from '@hooks';
import { AnalyticsManager, EventEnum } from '@managers';
import type { MatchActionType, UserSentMessage } from '@types';
import { useRef } from 'react';
import { ActivityIndicator, FlatList, Pressable, View } from 'react-native';
import {
  ChatRoomTile,
  ChatRoomTileDivider,
} from '../../../../../../../../components';

import FastImage from '@d11/react-native-fast-image';
import { colors, dimensions } from '@foundation';
import { useUpdateLastReadTimeMutation } from '@hooks';
import { useNavigation } from '@react-navigation/native';
// import { useRealm } from '@realm/react';
import type { ChatListScreenNavigationProp } from '../../../../types';
import ErrorFallback from '../ErrorFallback';
import NoChatRoomFallback from '../NoChatRoomFallback';
import styles from './styles';
import type { Props } from './types';

const ConversationsSection = ({ maxVisibleCount }: Props) => {
  const { data: userId } = useUserDetailsQuery({
    select: (data) => data.userId,
    notifyOnChangeProps: ['data'],
  });
  const { data: icon } = useAppAssets({
    select: (data) => data.other['new-contact-icon'],
  });
  const { data: chatrooms = [] } = useChatListQuery({
    chatListType: 'matchesAndOutreach',
    chatRoomType: 'nonEmpty',
  });

  const isDataAvailable = !!chatrooms;
  const isListEmpty = isDataAvailable && chatrooms.length === 0;
  const isErrorWithNoData = !chatrooms;
  const hasMoreThan10Rooms = chatrooms ? chatrooms.length > 10 : false;

  const navigation = useNavigation<ChatListScreenNavigationProp>();

  const { mutate: lastReadMutate } = useUpdateLastReadTimeMutation();
  const seenMutationtimeout = useRef<number | null>(null);
  const maxChatrooms = Math.min(maxVisibleCount, chatrooms.length);
  const renderItem = ({ item, index }) => {
    const chatRoomDetails = item;

    const matchUser = chatRoomDetails.userList.find((user) => {
      return user.userId !== userId;
    });

    const selfUser = chatRoomDetails.userList.find((user) => {
      return user.userId === userId;
    });
    const isCatfish = selfUser?.showSuspiciousActivityPrompt ?? false;

    let lastMessage: UserSentMessage | null = null;
    if (chatRoomDetails.lastMessageDetails) {
      switch (chatRoomDetails.lastMessageDetails.type) {
        case 'media':
        case 'mediaReply':
        case 'text':
        case 'textReply':
        case 'povReply':
        case 'profileSectionReply':
        case 'clickableLink':
          lastMessage = chatRoomDetails.lastMessageDetails;
      }
    }

    const hasDivider = index !== maxChatrooms - 1;
    const isMessageSentBySelf = lastMessage?.senderId === userId;
    const navigateToChatScreen = () => {
      if (matchUser?.userId === 18868) {
        AnalyticsManager.logEvent({
          eventType: EventEnum.ChatsScreen,
          eventName: 'Chatroom opened - Schmooze stories',
          properties: {
            chatroomId: chatRoomDetails.chatRoomId,
            userId: userId,
          },
        });
      }
      if (seenMutationtimeout.current) {
        clearTimeout(seenMutationtimeout.current);
      }
      seenMutationtimeout.current = setTimeout(() => {
        lastReadMutate({
          chatRoomId: chatRoomDetails.chatRoomId,
          isCustomerSupport: false,
        });
      }, 500);
      navigation.navigate('ChatMessages', {
        screen: 'NonCSChatMessagesList',
        params: {
          chatRoomId: chatRoomDetails.chatRoomId,
          lastMessage: chatRoomDetails.lastMessageDetails,
          usermatchType: chatRoomDetails.u1MatchActionType,
        },
      });
    };

    const isDeleted =
      (chatRoomDetails.invisibleToUserIds?.length ?? 0) > 0 ||
      chatRoomDetails.isClosed;

    const usermatchType: MatchActionType | undefined =
      chatRoomDetails?.u1MatchActionType;

    if (matchUser) {
      return (
        <>
          <Pressable style={styles.tileWrapper} onPress={navigateToChatScreen}>
            <ChatRoomTile
              createdAtTimestamp={chatRoomDetails.createdOn}
              isCatfish={isCatfish}
              isDeleted={isDeleted}
              isMessageSentBySelf={isMessageSentBySelf}
              lastMessageDetails={lastMessage}
              matchtype={usermatchType}
              name={matchUser.firstName}
              otherUserId={matchUser.userId}
              profilePicUrl={isDeleted ? icon ?? '' : matchUser.profilePicUrl}
              isUnread={
                (selfUser?.lastReadTime ?? 0) < (lastMessage?.createdAt ?? 0) &&
                lastMessage?.senderId != selfUser?.userId
              }
            />
          </Pressable>
          {hasDivider ? (
            <View style={{ marginLeft: 20, paddingRight: 20 }}>
              <ChatRoomTileDivider key={`divider-${index}`} />
            </View>
          ) : null}
        </>
      );
    }
    return <View />;
  };

  return (
    <View style={styles.wrapper}>
      <Show when={!isListEmpty}>
        <View style={styles.titleWrapper}>
          <FastImage
            resizeMode="contain"
            source={require('@assets/images/chat-list-screen/recent.webp')}
            style={styles.recentIcon}
          />
          <StyledText style={styles.heading}>Recent chats</StyledText>
        </View>
      </Show>
      {/* TODO: Add loading state. */}
      <Show
        fallback={<ErrorFallback onRetryPress={() => {}} />}
        when={!isErrorWithNoData}
      >
        <Show fallback={<NoChatRoomFallback />} when={!isListEmpty}>
          <Show fallback={<ActivityIndicator />} when={isDataAvailable}>
            <Show when={!!chatrooms}>
              <FlatList
                bounces={false}
                contentContainerStyle={{ paddingBottom: dimensions[10] }}
                data={chatrooms.slice(0, maxChatrooms)}
                keyExtractor={(item) => item.chatRoomId}
                renderItem={renderItem}
                ListFooterComponent={
                  <Show when={hasMoreThan10Rooms}>
                    <SeeMoreButton />
                  </Show>
                }
                style={{
                  flex: 1,
                }}
              />
            </Show>
          </Show>
        </Show>
      </Show>
    </View>
  );
};

const SeeMoreButton = () => {
  const navigation = useNavigation<ChatListScreenNavigationProp>();
  const navigateToAllChatsScreen = () => {
    navigation.navigate('AllChats', {
      type: 'matches',
    });
  };

  return (
    <View style={styles.footerWrapper}>
      <Pressable style={styles.seeAllButton} onPress={navigateToAllChatsScreen}>
        <SearchIcon color={colors.primary.yaleBlue} size={16} />
        <StyledText style={styles.seeAllText}>See all chats</StyledText>
      </Pressable>
    </View>
  );
};

export default ConversationsSection;

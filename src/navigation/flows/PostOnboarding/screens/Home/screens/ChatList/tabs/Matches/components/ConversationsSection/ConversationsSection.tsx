import { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Animated as RNAnimated,
  Pressable,
  View,
} from 'react-native';
import Animated, { Layout } from 'react-native-reanimated';
import Swipeable from 'react-native-gesture-handler/Swipeable';
import { useNavigation } from '@react-navigation/native';

import {
  ArchiveIcon,
  DeleteIcon,
  ForwardIcon,
  Show,
  StyledText,
  TextButton,
} from '@components';
import ErrorFallback from '../ErrorFallback';
import NoChatRoomFallback from '../NoChatRoomFallback';
import {
  ChatRoomTile,
  ChatRoomTileDivider,
} from '../../../../../../../../components';

import {
  sortChatRoomList,
  useAppAssets,
  useArchiveChatRoomMutation,
  useBlockUserMutation,
  useUserDetailsQuery,
} from '@hooks';

import { renderSwipeActionButton } from '../../../../../../../../utils';

import styles from './styles';
import { colors, dimensions } from '@foundation';

import type { Props } from './types';
import type { ChatRoom, Message, MessageRaw, UserSentMessage } from '@types';
import type { ChatListScreenNavigationProp } from '../../../../types';

import { useUpdateLastReadTimeMutation } from '@hooks';
import { queryClient } from '@providers';
import { createSingleReadQuery } from '@hooks/chatData/useChatMessagesQuery/utils';

import { QueryKeyGenerator } from '@utils';
import { transformRawMessage } from '@hooks/chatData/utils';
import { InfiniteData } from '@tanstack/react-query';
import { addMessagesToRealm } from '@db';
import { useRealm } from '@realm/react';
import ComplimentPrompt from '../ComplimentPrompt';
import Toast from 'react-native-toast-message';
import { FlashList } from '@shopify/flash-list';
import { AnalyticsManager, EventEnum } from '@managers';

const AnimatedSwipeable = Animated.createAnimatedComponent(Swipeable);

const ConversationsSection = ({
  maxVisibleCount,
  navigateToCompliments,
}: Props) => {
  const { mutateAsync: unmatchMutate } = useBlockUserMutation();
  const { data: userId } = useUserDetailsQuery({
    select: (data) => data.userId,
    notifyOnChangeProps: ['data'],
  });
  const { data: icon } = useAppAssets({
    select: (data) => data.other['new-contact-icon'],
  });
  const realm = useRealm();
  // TODO: Handle cases of archived/deleted chatrooms.

  const [chatrooms, setChatrooms] = useState([] as ChatRoom[]);

  useEffect(() => {
    const messageObject = realm.objects('Chatroom');
    const filteredObjects = messageObject.filtered(
      'type IN $0 AND isEmpty != $1 AND isArchived != true AND isDeleted != true',
      ['OUTREACH', 'EXTERNAL', 'MATCH'],
      true
    );

    setChatrooms(
      sortChatRoomList(
        filteredObjects.map((m) =>
          JSON.parse(m.chatroom as string)
        ) as ChatRoom[]
      )
    );
    filteredObjects.addListener((collection) => {
      setChatrooms(
        sortChatRoomList(
          collection.map((m) => JSON.parse(m.chatroom as string)) as ChatRoom[]
        )
      );
    });

    return () => {
      filteredObjects.removeAllListeners();
    };

    // const listener = filteredObjects.addListener((collection, changes) => {
    //   // Handle changes here
    //   console.log('Collection changed:', collection);
    // });
    // return () => {
    //   // Clean up the listener when the component unmounts
    // };
  }, [realm]);

  const onceCheck = useRef(true);

  const fetchMessages = async (chatroomId) => {
    const firestoreQuery = createSingleReadQuery({
      chatRoomId: chatroomId,
      requestedListSize: 20,
    });

    const snapshot = await firestoreQuery.get();
    const parsedMessages: Message[] = [];
    if (snapshot.metadata.fromCache) {
      // throw Error('getting from cache');
    }

    /**
     * Messages are iterated in descending order since latest messages come first and
     * old messages come last.
     */

    for (let index = 0; index < snapshot.docs.length; index++) {
      const doc = snapshot.docs[index];
      const messageRaw = doc.data() as MessageRaw;

      const parsedMessage = transformRawMessage({
        rawMessage: messageRaw,
      });
      if (parsedMessage) {
        parsedMessages.push(parsedMessage);
      }
    }

    addMessagesToRealm({
      realm,
      messages: parsedMessages
        .filter((m) => m.type !== 'dateStamp')
        .map((m) => {
          return {
            chatMessage: JSON.stringify(m),
            chatroomId: chatroomId,
            createdAt: m.createdAt,
            messageId: m.messageId,
            status: 'sent',
            type: m.type,
            updatedAt: m.updatedAt,
          };
        }),
    });

    queryClient.setQueryData<InfiniteData<Message[]>>(
      QueryKeyGenerator.ChatMessages(chatroomId),
      (data) => {
        if (data) {
          return data;
        } else {
          return {
            pageParams: [],
            pages: [[...parsedMessages]],
          };
        }
      }
    );
  };

  useEffect(() => {
    if (onceCheck.current && chatrooms) {
      onceCheck.current = false;
      const topChatrooms = chatrooms.slice(0, Math.min(20, chatrooms.length));
      for (const chatroom of topChatrooms) {
        fetchMessages(chatroom.chatRoomId);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chatrooms]);

  const swipeableRef = useRef<Swipeable>(null);

  const isDataAvailable = !!chatrooms;
  const isListEmpty = isDataAvailable && chatrooms.length === 0;
  const isErrorWithNoData = !chatrooms;
  const hasMoreThan10Rooms = chatrooms ? chatrooms.length > 10 : false;

  const navigation = useNavigation<ChatListScreenNavigationProp>();

  const { mutate } = useArchiveChatRoomMutation({
    onSuccess: () => {
      // refetchChatList();
    },
  });

  const { mutate: lastReadMutate } = useUpdateLastReadTimeMutation();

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
      lastReadMutate({
        chatRoomId: chatRoomDetails.chatRoomId,
        isCustomerSupport: false,
      });
      navigation.navigate('ChatMessages', {
        screen: 'NonCSChatMessagesList',
        params: {
          chatRoomId: chatRoomDetails.chatRoomId,
          lastMessage: chatRoomDetails.lastMessageDetails,
        },
      });
    };

    const deleteChatRoom = async () => {
      let otherUserId = matchUser?.userId;
      if (!otherUserId) {
        const otherUserData = chatRoomDetails?.userList.filter(
          (user) => user.userId !== selfUser?.userId
        );
        if (otherUserData && otherUserData?.length > 0) {
          otherUserId = otherUserData[0].userId;
        }
      }
      Toast.show({
        type: 'successToast',
        text1: 'You deleted ' + matchUser?.firstName,
      });

      await unmatchMutate({
        chatroomId: chatRoomDetails.chatRoomId,
        chatroomType: 'matchesAndOutreach',
        userId: otherUserId ?? -1,
        isReport: false,
        roomType: 'empty',
        reportedFromFlow: 'chat',
      });
    };
    const archiveChatRoom = () => {
      if (swipeableRef.current) {
        swipeableRef.current.close();
      }
      AnalyticsManager.logEvent({
        eventType: EventEnum.ChatsScreen,
        eventName: 'Chatroom archived button',
        properties: {
          chatroomId: chatRoomDetails.chatRoomId,
          userId: userId,
        },
      });
      mutate({
        chatRoomId: chatRoomDetails.chatRoomId,
        chatRoomType: 'matchesAndOutreach',
        chatType: 'nonEmpty',
      });
    };

    const isDeleted =
      (chatRoomDetails.invisibleToUserIds?.length ?? 0) > 0 ||
      chatRoomDetails.isClosed;

    const renderArchiveButton = (
      _,
      dragAnimatedValue: RNAnimated.AnimatedInterpolation<number | string>
    ) => {
      return renderSwipeActionButton({
        dragAnimatedValue,
        onPress: isDeleted ? deleteChatRoom : archiveChatRoom,
        labelColor: isDeleted
          ? colors.common.white
          : colors.typography.vampireBlack,
        IconComponent: isDeleted
          ? () => (
              <DeleteIcon
                color={colors.common.white}
                fillColor={colors.common.transparent}
                size={dimensions[5]}
                strokeWidth={2}
              />
            )
          : ArchiveIcon,
        label: isDeleted ? 'Delete' : 'Archive',
        color: isDeleted
          ? colors.semantics.cinnamonRed
          : colors.semantics.cosmicYellowCosmicYellow,
      });
    };

    if (matchUser) {
      return (
        <>
          <Pressable style={styles.tileWrapper} onPress={navigateToChatScreen}>
            <AnimatedSwipeable
              key={matchUser.userId}
              ref={swipeableRef}
              containerStyle={{ paddingLeft: 20 }}
              enabled={matchUser?.userId !== 18868}
              friction={1}
              layout={Layout}
              overshootFriction={1}
              renderRightActions={renderArchiveButton}
            >
              <ChatRoomTile
                createdAtTimestamp={chatRoomDetails.createdOn}
                isCatfish={isCatfish}
                isDeleted={isDeleted}
                isMessageSentBySelf={isMessageSentBySelf}
                lastMessageDetails={lastMessage}
                name={matchUser.firstName}
                otherUserId={matchUser.userId}
                profilePicUrl={isDeleted ? icon ?? '' : matchUser.profilePicUrl}
                isUnread={
                  (selfUser?.lastReadTime ?? 0) <
                    (lastMessage?.createdAt ?? 0) &&
                  lastMessage?.senderId != selfUser?.userId
                }
              />
            </AnimatedSwipeable>
          </Pressable>
          {hasDivider ? <ChatRoomTileDivider key={`divider-${index}`} /> : null}
        </>
      );
    }
    return <View />;
  };

  return (
    <View style={styles.wrapper}>
      <Show when={!isListEmpty}>
        <StyledText style={styles.heading} variant="h4">
          Conversations
        </StyledText>
      </Show>
      {/* TODO: Add loading state. */}
      <Show
        fallback={<ErrorFallback onRetryPress={() => {}} />}
        when={!isErrorWithNoData}
      >
        <Show fallback={<NoChatRoomFallback />} when={!isListEmpty}>
          <Show fallback={<ActivityIndicator />} when={isDataAvailable}>
            <>
              <Show when={!!chatrooms}>
                <FlashList
                  bounces={false}
                  data={chatrooms.slice(0, maxChatrooms)}
                  keyExtractor={(item) => item.chatRoomId}
                  renderItem={renderItem}
                  style={{
                    flex: 1,
                  }}
                />
              </Show>

              <Show
                when={
                  chatrooms.length === 1 && chatrooms[0].type === 'OUTREACH'
                }
              >
                <View style={{ paddingHorizontal: 20, marginTop: 20 }}>
                  <ComplimentPrompt
                    navigateToCompliments={navigateToCompliments}
                  />
                </View>
              </Show>
              <Show when={hasMoreThan10Rooms}>
                <SeeMoreButton />
              </Show>
            </>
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
      <View>
        <TextButton
          icon={<ForwardIcon size={dimensions[2]} />}
          label="See more"
          size="md"
          onPress={navigateToAllChatsScreen}
        />
      </View>
    </View>
  );
};

export default ConversationsSection;

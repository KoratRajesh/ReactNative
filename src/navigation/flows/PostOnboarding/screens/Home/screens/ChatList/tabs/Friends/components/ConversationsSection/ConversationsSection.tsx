import {
  ArrowDivider,
  ArrowIcon,
  BotIcon,
  ForwardIcon,
  Show,
  StyledText,
  TextButton,
} from '@components';
import FastImage from '@d11/react-native-fast-image';
import {
  sortChatRoomList,
  useAIBotV2Personas,
  useAppAssets,
  useFetchInitData,
  useUserDetailsQuery,
} from '@hooks';
import type { ChatRoom, MatchActionType, UserSentMessage } from '@types';
import { ReactNode, useCallback, useEffect, useRef, useState } from 'react';
import { Pressable, TouchableOpacity, View } from 'react-native';
import {
  ChatRoomTile,
  ChatRoomTileDivider,
} from '../../../../../../../../components';

import { borderRadii, colors, dimensions } from '@foundation';
import { useUpdateLastReadTimeMutation } from '@hooks';
import { useNavigation } from '@react-navigation/native';
import { useRealm } from '@realm/react';
import type { ChatListScreenNavigationProp } from '../../../../types';
import ErrorFallback from '../ErrorFallback';
import InviteFriendsCard from '../InviteFriendsCard';
import MiniInviteCard from '../MiniInviteCard';
import { primitiveStorage } from '@storage';
import { RECENTLY_CALLED_KEY } from '../../../../../AiBotV2/constants';
import styles from './styles';
import type { Props } from './types';

const ConversationsSection = ({ maxVisibleCount }: Props) => {
  const { data: icon } = useAppAssets({
    select: (data) => data.other['user-placeholder'],
  });
  const navigation = useNavigation<ChatListScreenNavigationProp>();
  const { data: userId } = useUserDetailsQuery({
    select: (data) => data.userId,
    notifyOnChangeProps: ['data'],
  });
  const { data: personas } = useAIBotV2Personas({});
  const firstPersona = personas?.[2];
  const { data: initData } = useFetchInitData();
  const recentlyCalled = firstPersona?.voiceAgentDetails?.voiceAgentId
    ? primitiveStorage.getNumber(
        RECENTLY_CALLED_KEY + '_' + firstPersona.voiceAgentDetails.voiceAgentId
      )
    : null;
  const personaSubtitle = recentlyCalled
    ? 'You recently had a call'
    : firstPersona?.personalityDetails?.topics ?? '';
  const isCallingEnabled =
    !!firstPersona?.voiceAgentDetails?.voiceEnabled &&
    !!firstPersona?.voiceAgentDetails?.voiceAgentId &&
    initData?.aiCallStatus !== 'DISABLED';

  const handleCalling = useCallback(() => {
    navigation.navigate('PersonaSelectionScreen', {
      screen: 'ChatScreen',
      params: { chatroomId: '', selectedAgentIndex: 2 },
    });
    navigation.navigate('PersonaSelectionScreen', {
      screen: 'CallScreen',
      params: { selectedAgentIndex: 2 },
    });
  }, [navigation]);

  // TODO: Handle cases of archived/deleted chatrooms.

  const [chatrooms, setChatrooms] = useState([] as ChatRoom[]);
  const realm = useRealm();
  useEffect(() => {
    const messageObject = realm.objects('Chatroom');
    const filteredObjects = messageObject.filtered(
      'type IN $0 AND isArchived != true AND isDeleted != true',
      ['FRIEND']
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

  const isDataAvailable = !!chatrooms;
  const isListEmpty = isDataAvailable ? chatrooms.length === 0 : true;
  const isErrorWithNoData = !chatrooms;
  const hasMoreThan10Rooms = chatrooms ? chatrooms.length > 10 : false;

  const { mutate: lastReadMutate } = useUpdateLastReadTimeMutation();
  const seenMutationtimeout = useRef<number | null>(null);
  const renderedList: ReactNode[] = [];
  if (isDataAvailable && userId) {
    const maxChatrooms = Math.min(maxVisibleCount, chatrooms.length);

    for (let index = 0; index < maxChatrooms; index++) {
      const chatRoomDetails = chatrooms[index];
      const friendUser = chatRoomDetails.userList.find((user) => {
        return user.userId !== userId;
      });
      const selfUser = chatRoomDetails.userList.find((user) => {
        return user.userId === userId;
      });
      const isCatfish = false;

      let lastMessage: UserSentMessage | null = null;
      if (chatRoomDetails.lastMessageDetails) {
        switch (chatRoomDetails.lastMessageDetails.type) {
          case 'media':
          case 'mediaReply':
          case 'text':
          case 'textReply':
          case 'profileSectionReply':
          case 'povReply':
            lastMessage = chatRoomDetails.lastMessageDetails;
        }
      }

      const hasDivider = index !== maxChatrooms - 1;
      const isMessageSentBySelf = lastMessage?.senderId === userId;
      const navigateToChatScreen = () => {
        if (seenMutationtimeout.current) {
          clearTimeout(seenMutationtimeout.current);
        }
        seenMutationtimeout.current = setTimeout(
          () =>
            lastReadMutate({
              chatRoomId: chatRoomDetails.chatRoomId,
              isCustomerSupport: false,
            }),
          500
        );
        navigation.navigate('ChatMessages', {
          screen: 'NonCSChatMessagesList',
          params: {
            chatRoomId: chatRoomDetails.chatRoomId,
            lastMessage: chatRoomDetails.lastMessageDetails,
          },
        });
      };

      const isDeleted =
        (chatRoomDetails.invisibleToUserIds?.length ?? 0) > 0 ||
        chatRoomDetails.isClosed;

      const usermatchType: MatchActionType | undefined = (
        chatRoomDetails as Partial<{ u1MatchActionType: MatchActionType }>
      )?.u1MatchActionType;

      if (friendUser) {
        renderedList.push(
          <Pressable style={styles.tileWrapper} onPress={navigateToChatScreen}>
            <ChatRoomTile
              createdAtTimestamp={chatRoomDetails.createdOn}
              isCatfish={isCatfish}
              isDeleted={isDeleted}
              isMessageSentBySelf={isMessageSentBySelf}
              lastMessageDetails={lastMessage}
              matchtype={usermatchType}
              name={friendUser.firstName}
              otherUserId={friendUser.userId}
              profilePicUrl={isDeleted ? icon ?? '' : friendUser.profilePicUrl}
              isUnread={
                (selfUser?.lastReadTime ?? 0) < (lastMessage?.createdAt ?? 0) &&
                lastMessage?.senderId !== selfUser?.userId
              }
            />
          </Pressable>
        );

        if (hasDivider) {
          renderedList.push(<ChatRoomTileDivider key={`divider-${index}`} />);
        }
      }
    }
  }
  const renderFriendsPersonaCard = useCallback(() => {
    return (
      <Pressable
        style={{
          backgroundColor: colors.background.white,
          borderRadius: borderRadii.md,
          marginHorizontal: dimensions[4],
          padding: dimensions[4],
        }}
        onPress={() => {
          navigation.navigate('PersonaSelectionScreen', {
            screen: 'ChatScreen',
            params: { chatroomId: '', selectedAgentIndex: 2 },
          });
        }}
      >
        <View style={{ flexDirection: 'row', flex: 1, alignItems: 'center' }}>
          <View
            style={{
              flexDirection: 'row',
              flex: 1,
            }}
          >
            <BotIcon color={colors.primary.yaleBlue} strokeWidth={1} />
            <StyledText
              variant="b1-m"
              style={{
                color: colors.primary.yaleBlue,
                marginLeft: dimensions[1],
              }}
            >
              AI companion
            </StyledText>
          </View>
          <TouchableOpacity
            hitSlop={16}
            onPress={() => navigation.navigate('PersonaSelectionScreen')}
          >
            <ArrowIcon color={colors.primary.yaleBlue} />
          </TouchableOpacity>
        </View>
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            marginTop: dimensions[5],
          }}
        >
          <FastImage
            source={{ uri: firstPersona?.personaImage }}
            style={{
              borderRadius: borderRadii.full,
              height: 52,
              marginRight: dimensions[3],
              aspectRatio: 1,
            }}
          />
          <View style={{ flex: 1 }}>
            <StyledText variant="b1-m">
              {firstPersona?.personaName ?? 'AI companion'}
            </StyledText>
            <StyledText
              variant="b2-m"
              style={{
                color: colors.typography.typoSecondary,
                marginTop: dimensions[2],
              }}
            >
              {personaSubtitle}
            </StyledText>
          </View>
          <Show when={isCallingEnabled}>
            <TouchableOpacity
              style={{
                alignContent: 'center',
                backgroundColor: colors.semantics.aquaGreen,
                borderRadius: 999,
                height: 24,
                justifyContent: 'center',
                marginLeft: dimensions[2],
                width: 24,
              }}
              onPress={handleCalling}
            >
              <FastImage
                source={require('@images/invite-crush/call.webp')}
                tintColor={colors.common.white}
                style={{
                  alignSelf: 'center',
                  height: dimensions[3],
                  width: dimensions[3],
                }}
              />
            </TouchableOpacity>
          </Show>
        </View>
      </Pressable>
    );
  }, [
    firstPersona?.personaImage,
    firstPersona?.personaName,
    handleCalling,
    isCallingEnabled,
    navigation,
    personaSubtitle,
  ]);
  return (
    <Show
      when={!isListEmpty}
      fallback={
        <View
          style={{
            flex: 1,
            justifyContent: 'center',
          }}
        >
          <InviteFriendsCard />
          <View
            style={{
              width: '100%',
              alignItems: 'center',
              justifyContent: 'center',
              marginVertical: dimensions[10],
            }}
          >
            <ArrowDivider height={6} width={114} />
          </View>
          {renderFriendsPersonaCard()}
        </View>
      }
    >
      <>
        <MiniInviteCard friendsCount={chatrooms.length} />
        {renderFriendsPersonaCard()}
        <View style={styles.wrapper}>
          <StyledText style={styles.heading} variant="b2-b">
            Conversations
          </StyledText>
          {/* TODO: Add loading state. */}
          <Show fallback={<ErrorFallback />} when={!isErrorWithNoData}>
            <Show when={isDataAvailable}>
              <>
                <View>{renderedList}</View>
                <Show when={hasMoreThan10Rooms}>
                  <SeeMoreButton />
                </Show>
              </>
            </Show>
          </Show>
        </View>
      </>
    </Show>
  );
};

const SeeMoreButton = () => {
  const navigation = useNavigation<ChatListScreenNavigationProp>();
  const navigateToAllChatsScreen = () => {
    navigation.navigate('AllChats', { type: 'friends' });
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

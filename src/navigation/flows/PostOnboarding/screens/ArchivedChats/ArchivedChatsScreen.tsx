import { Animated, Image, Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Swipeable } from 'react-native-gesture-handler';
import { FlashList } from '@shopify/flash-list';

import {
  BackWithShaftIcon,
  Button,
  IconButton,
  OutlinedText,
  RestoreIcon,
  ScreenFrame,
  Show,
  StyledText,
} from '@components';
import { ChatRoomTile, ChatRoomTileDivider } from '../../components';

import {
  useArchiveChatRoomMutation,
  useChatListQuery,
  useUserDetailsQuery,
} from '@hooks';

import { renderSwipeActionButton } from '../../utils';

import styles from './styles';
import { colors, dimensions } from '@foundation';

import type {
  EmptyChatsCardProps,
  NonEmptyChatsCardProps,
  Props,
} from './types';
import type {
  ChatRoom,
  DateStampMessage,
  Message,
  UserSentMessage,
} from '@types';

const ArchivedChatsScreen = ({ navigation }: Props) => {
  const { top } = useSafeAreaInsets();
  const wrapperStyle = { paddingTop: Math.max(top, dimensions[12]) };

  const { data: chatRoomList = [] } = useChatListQuery({
    chatListType: 'archived',
    chatRoomType: 'nonEmpty',
  });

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
      chatRoomId: data.chatRoomId,
      lastMessage: data.lastMessage,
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
              Archive
            </OutlinedText>
          </View>
        </View>

        <Show
          fallback={<EmptyChatsCard onButtonPress={navigateToPrevScreen} />}
          when={chatRoomList.length > 0}
        >
          <NonEmptyChatsCard
            list={chatRoomList}
            onTilePress={navigateToChatScreen}
          />
        </Show>
      </View>
    </ScreenFrame>
  );
};

const EmptyChatsCard = ({ onButtonPress }: EmptyChatsCardProps) => {
  return (
    <View style={[styles.card, styles.emptyCard]}>
      <Image
        source={require('@images/archived-chats-screen/no-chats-cover.webp')}
        style={styles.emptyCardImage}
      />
      <StyledText style={styles.emptyCardText} variant="b1-m">
        No chats archived
      </StyledText>
      <Button
        colorScheme="yellow"
        label="Go to chats"
        variant="primary"
        onPress={onButtonPress}
      />
    </View>
  );
};

const NonEmptyChatsCard = ({ list, onTilePress }: NonEmptyChatsCardProps) => {
  const { data: userId = -1 } = useUserDetailsQuery({
    select: (data) => data.userId,
    notifyOnChangeProps: ['data'],
  });

  const { mutate } = useArchiveChatRoomMutation();

  return (
    <View style={[styles.card, styles.nonEmptyCard]}>
      <StyledText variant="h4">Swipe to restore chats</StyledText>
      <FlashList
        ItemSeparatorComponent={ChatRoomTileDivider}
        data={list}
        estimatedItemSize={dimensions[21]}
        renderItem={({ item: chatRoomDetails }) => {
          const otherUser = chatRoomDetails.userList.find((user) => {
            return user.userId !== userId;
          });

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
          const isMessageSentBySelf = lastMessage?.senderId === userId;
          const pressHandler = () => {
            onTilePress({
              chatRoomId: chatRoomDetails.chatRoomId,
              lastMessage: chatRoomDetails.lastMessageDetails,
            });
          };

          const unarchiveChatRoom = () => {
            mutate({
              chatRoomId: chatRoomDetails.chatRoomId,
              chatRoomType: 'archived',
            });
          };

          const renderUnarchiveButton = (
            _,
            dragAnimatedValue: Animated.AnimatedInterpolation<number | string>
          ) => {
            return renderSwipeActionButton({
              dragAnimatedValue,
              color: colors.aquamarineGreen,
              label: 'Restore',
              IconComponent: RestoreIcon,
              onPress: unarchiveChatRoom,
            });
          };

          return (
            <Swipeable
              friction={2}
              overshootFriction={3}
              renderRightActions={renderUnarchiveButton}
            >
              <Pressable onPress={pressHandler}>
                <ChatRoomTile
                  createdAtTimestamp={chatRoomDetails.createdOn}
                  isMessageSentBySelf={isMessageSentBySelf}
                  lastMessageDetails={lastMessage}
                  name={otherUser?.firstName ?? ''}
                  profilePicUrl={otherUser?.profilePicUrl ?? ''}
                />
              </Pressable>
            </Swipeable>
          );
        }}
      />
    </View>
  );
};

export default ArchivedChatsScreen;

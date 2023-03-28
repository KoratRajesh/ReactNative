import { Pressable, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { FlashList } from '@shopify/flash-list';

import {
  BackWithShaftIcon,
  ChatRoomTile,
  ChatRoomTileDivider,
  IconButton,
  OutlinedText,
  ScreenFrame,
  SearchIcon,
} from '@components';

import { useChatListQuery, useUserDetailsQuery } from '@hooks';

import styles from './styles';
import { colors, dimensions } from '@foundation';

import type { Props } from './types';
import type { UserSentMessage } from '@types';

const AllChatsScreen = ({ navigation }: Props) => {
  // TODO: Add support for friends.
  const { data } = useChatListQuery({
    chatListType: 'matchesAndOutreach',
    chatRoomType: 'nonEmpty',
  });

  const { top } = useSafeAreaInsets();
  const wrapperStyle = { paddingTop: Math.max(top, dimensions[12]) };

  const navigateToPrevScreen = () => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    }
  };

  const { data: userId = -1 } = useUserDetailsQuery({
    select: (data) => data.userId,
    notifyOnChangeProps: ['data'],
  });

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
              All Conversations
            </OutlinedText>
          </View>
        </View>

        <View style={styles.card}>
          <View style={styles.searchBar}>
            <SearchIcon color={colors.onyx} size={dimensions[3]} />
            <TextInput
              placeholder="Search"
              style={styles.searchBarInput}
              // onChangeText={i}
            />
          </View>

          <FlashList
            ItemSeparatorComponent={ChatRoomTileDivider}
            data={data}
            estimatedItemSize={dimensions[21]}
            renderItem={({ item: chatRoomDetails }) => {
              const matchUser = chatRoomDetails.userList.find((user) => {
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
              const navigateToChatScreen = () => {
                navigation.navigate('Chat', {
                  chatRoomId: chatRoomDetails.chatRoomId,
                  lastMessage: chatRoomDetails.lastMessageDetails,
                });
              };

              return (
                <Pressable onPress={navigateToChatScreen}>
                  <ChatRoomTile
                    createdAtTimestamp={chatRoomDetails.createdOn}
                    isMessageSentBySelf={isMessageSentBySelf}
                    lastMessageDetails={lastMessage}
                    name={matchUser?.firstName ?? ''}
                    profilePicUrl={matchUser?.profilePicUrl ?? ''}
                  />
                </Pressable>
              );
            }}
          />
        </View>
      </View>
    </ScreenFrame>
  );
};

export default AllChatsScreen;

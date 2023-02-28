import { ActivityIndicator, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { FlashList } from '@shopify/flash-list';
import Constants from 'expo-constants';

import { ScreenFrame, Show } from '@components';
import { Message, PageHeader, SinglePagedMessageList } from './components';

import { useBothUserDetails } from './hooks';
import { useChatMessagesQuery } from '@hooks';

import { getMessageType } from './utils';

import styles from './styles';
import { colors, dimensions } from '@foundation';

import type { Props } from './types';

const MESSAGES_BATCH_SIZE: number =
  Constants.expoConfig?.extra?.chatMessagesBatchSize;

// TODO: Handle case of archived/deleted chatrooms.
const ChatScreen = ({ navigation, route }: Props) => {
  const { bottom, top } = useSafeAreaInsets();
  const wrapperStyle = {
    paddingBottom: Math.max(dimensions[10], bottom),
    paddingTop: Math.max(dimensions[14], top),
  };

  const chatRoomId = route.params.chatRoomId;
  const lastMessage = route.params.lastMessage;

  const { selfData, otherUserData } = useBothUserDetails(chatRoomId);
  const name = otherUserData?.firstName ?? '';
  const avatarUrl = otherUserData?.profilePicUrl ?? '';

  const { data, fetchNextPage, isFetching } = useChatMessagesQuery({
    chatRoomId,
  });
  const messagesList = data?.pages.flat(1) ?? [];

  const navigateToPrevScreen = () => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    }
  };

  const isMessageListShort =
    messagesList.length > 0 &&
    messagesList[messagesList.length - 1].type === 'humorMatch' &&
    messagesList.length < MESSAGES_BATCH_SIZE;

  return (
    <ScreenFrame>
      <View style={[styles.wrapper, wrapperStyle]}>
        <View style={styles.headerWrapper}>
          <PageHeader
            avatarUrl={avatarUrl}
            name={name}
            onBackPress={navigateToPrevScreen}
          />
        </View>
        <Show
          when={!isMessageListShort}
          fallback={
            <SinglePagedMessageList
              messages={messagesList}
              otherUserName={name}
              selfUserId={selfData?.userId ?? -1}
              selfUserName={selfData?.firstName ?? ''}
            />
          }
        >
          {/**
           * TODO: Evaluate estimated item size. Current value is from list with 2
           * messages
           */}
          <FlashList
            inverted
            contentContainerStyle={styles.list}
            data={messagesList}
            estimatedItemSize={40}
            getItemType={getMessageType}
            initialScrollIndex={0}
            ListFooterComponent={() => {
              const isLastMessageVisible =
                messagesList.length === 0 && !!lastMessage;

              return (
                <Show when={isFetching}>
                  <View>
                    <ActivityIndicator
                      color={colors.vampireBlack}
                      style={styles.spinnerWrapper}
                    />
                    <Show when={isLastMessageVisible}>
                      <Message
                        data={lastMessage!}
                        otherUserName={name}
                        selfUserId={selfData?.userId ?? -1}
                        selfUserName={selfData?.firstName ?? ''}
                      />
                    </Show>
                  </View>
                </Show>
              );
            }}
            renderItem={({ item }) => {
              return (
                <Message
                  data={item}
                  otherUserName={name}
                  selfUserId={selfData?.userId ?? -1}
                  selfUserName={selfData?.firstName ?? ''}
                />
              );
            }}
            onEndReached={fetchNextPage}
          />
        </Show>
      </View>
    </ScreenFrame>
  );
};

export default ChatScreen;

import { ActivityIndicator, View } from 'react-native';
import { FlashList } from '@shopify/flash-list';

import { Show } from '@components';
import Message from '../Message';

import { useChatMessagesQuery } from '@hooks';

import { getMessageType } from '../../utils';

import styles from './styles';
import { colors, gridSystem } from '@foundation';

import type { Props } from './types';

const MESSAGE_BUBBLE_WIDTH = gridSystem.screenGrid.getWidthByColumns(4);

const MessageList = ({
  chatRoomId,
  lastMessage,
  otherUserDetails,
  selfDetails,
}: Props) => {
  const { data, fetchNextPage, isFetching } = useChatMessagesQuery({
    chatRoomId,
    mediaPreviewWidth: MESSAGE_BUBBLE_WIDTH,
  });
  const messagesList = data?.pages.flat(1) ?? [];

  /**
   * TODO: Evaluate estimated item size. Current value is from list with 2
   * messages
   */
  return (
    <FlashList
      inverted
      contentContainerStyle={styles.list}
      data={messagesList}
      estimatedItemSize={40}
      getItemType={getMessageType}
      initialScrollIndex={0}
      showsVerticalScrollIndicator={false}
      ListFooterComponent={() => {
        const isLastMessageVisible = messagesList.length === 0 && !!lastMessage;

        return (
          <Show when={isFetching}>
            <View>
              <ActivityIndicator
                color={colors.vampireBlack}
                style={styles.spinnerWrapper}
              />
              <Show when={isLastMessageVisible}>
                <Message
                  chatRoomId={chatRoomId}
                  data={lastMessage!}
                  otherUserName={otherUserDetails?.firstName ?? ''}
                  selfUserId={selfDetails?.userId ?? -1}
                  selfUserName={selfDetails?.firstName ?? ''}
                />
              </Show>
            </View>
          </Show>
        );
      }}
      renderItem={({ item }) => {
        return (
          <Message
            chatRoomId={chatRoomId}
            data={item}
            otherUserName={otherUserDetails?.firstName ?? ''}
            selfUserId={selfDetails?.userId ?? -1}
            selfUserName={selfDetails?.firstName ?? ''}
          />
        );
      }}
      onEndReached={fetchNextPage}
    />
  );
};

export default MessageList;

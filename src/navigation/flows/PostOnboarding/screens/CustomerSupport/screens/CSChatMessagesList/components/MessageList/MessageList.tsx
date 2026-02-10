import {
  useCSChatMessagesQuery,
  useUserDetailsQuery,
  CSChatRoomMessage,
} from '@hooks';
import { useEffect, useRef, useMemo } from 'react';

import { BottomSheetRef, StyledText } from '@components';
import { UserSentMessage } from '@types';
/* eslint-disable @typescript-eslint/no-empty-function */
import { gridSystem } from '@foundation';
import { useUpdateLastReadTimeMutation } from '@hooks';
import { InviteConnectionsBottomSheet } from '@navigation/flows/PostOnboarding/components';
import { TimeTag } from '@navigation/flows/PostOnboarding/screens/ChatMessages/components';
import { getCSMessageType } from '@navigation/flows/PostOnboarding/screens/ChatMessages/utils';
import { FlashList } from '@shopify/flash-list';
import { View } from 'react-native';
import UserSentMessageWithGesture from '../UserSentMessageWithGesture';
import styles from './styles';
import type { Props } from './types';

const MESSAGE_BUBBLE_WIDTH = gridSystem.screenGrid.getWidthByColumns(4);

const MessageList = ({
  chatRoomId,
  navigateToEditProfile,
  navigateToVerifyProfile,
}: Props) => {
  const { data: userId = -1 } = useUserDetailsQuery({
    select: (data) => data.userId,
    notifyOnChangeProps: ['data'],
  });

  const { data, fetchNextPage } = useCSChatMessagesQuery({
    chatRoomId,
    mediaPreviewWidth: MESSAGE_BUBBLE_WIDTH,
  });
  const messagesList = useMemo(() => data?.pages.flat(1) ?? [], [data?.pages]);

  const { mutate } = useUpdateLastReadTimeMutation();
  const seenMutationtimeout = useRef<ReturnType<typeof setTimeout> | null>(
    null
  );
  const bottomSheetRef = useRef<BottomSheetRef>(null);
  const listRef = useRef<FlashList<CSChatRoomMessage>>(null);

  const newestItem = messagesList[0];
  const newestId = useMemo(() => {
    if (!newestItem) return undefined;
    if (newestItem.type === 'dateStamp') {
      return newestItem.time.toString();
    }
    return (newestItem as UserSentMessage).messageId;
  }, [newestItem]);

  const lastMessageId = useRef<string | undefined>(newestId);

  useEffect(() => {
    if (newestId && newestId !== lastMessageId.current) {
      lastMessageId.current = newestId;
      setTimeout(() => {
        listRef.current?.scrollToOffset({ offset: 0, animated: true });
      }, 500);
    }
  }, [newestId]);

  useEffect(() => {
    if (seenMutationtimeout.current) {
      clearTimeout(seenMutationtimeout.current);
    }
    seenMutationtimeout.current = setTimeout(() => {
      mutate({
        chatRoomId: chatRoomId,
        isCustomerSupport: true,
      });
    }, 500);
  }, [chatRoomId, mutate]);

  /**
   * TODO: Evaluate estimated item size. Current value is from list with 2
   * messages
   */

  const onClickAppAction = (action: string) => {
    switch (action) {
      case 'openReferral':
        bottomSheetRef.current?.present();
        break;
      case 'completeProfile':
        navigateToEditProfile();
        break;
      case 'verifyProfile':
        navigateToVerifyProfile();
        break;
    }
  };
  return (
    <View
      style={{
        flex: 1,
      }}
    >
      <FlashList
        ref={listRef}
        inverted
        contentContainerStyle={styles.list}
        data={messagesList}
        estimatedItemSize={40}
        getItemType={getCSMessageType}
        initialScrollIndex={0}
        showsVerticalScrollIndicator={false}
        keyExtractor={(item) => {
          if (item.type === 'dateStamp') {
            return item.time.toString();
          } else {
            return item.messageId;
          }
        }}
        renderItem={({ item }) => {
          switch (item.type) {
            case 'csQueryInitiation': {
              const content =
                item.type === 'csQueryInitiation' ? item.content : null;
              const textOutput =
                typeof content === 'string'
                  ? content
                  : (content as unknown as { text: string })?.text || '';
              return (
                <View style={styles.csQueryInitiationWrapper}>
                  <StyledText variant="b2-m">{textOutput}</StyledText>
                </View>
              );
            }
            case 'dateStamp':
              return (
                <View style={styles.dateWrapper}>
                  <TimeTag timestamp={item.time} />
                </View>
              );
            case 'media':
            case 'mediaReply':
            case 'text':
            case 'textReply':
            case 'clickableLink':
              return (
                <UserSentMessageWithGesture
                  data={item}
                  otherUserName="Schmooze Boo"
                  selfUserId={userId}
                  onClickAppAction={onClickAppAction}
                  onGenerateLinkPreview={() => {}}
                  onRetry={async () => {}}
                />
              );
              break;
            default:
              return <View />;
          }
        }}
        onEndReached={fetchNextPage}
      />
      <InviteConnectionsBottomSheet
        ref={bottomSheetRef}
        showRewardCard
        source="Chats"
      />
    </View>
  );
};

export default MessageList;

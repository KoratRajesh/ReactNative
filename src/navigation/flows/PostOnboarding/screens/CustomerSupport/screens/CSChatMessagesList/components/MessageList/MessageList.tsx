import { useCSChatMessagesQuery, useUserDetailsQuery } from '@hooks';
import { useEffect, useRef } from 'react';

import { BottomSheetRef, StyledText } from '@components';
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
  const messagesList = data?.pages.flat(1) ?? [];

  const { mutate } = useUpdateLastReadTimeMutation();
  const seenMutationtimeout = useRef<number | null>(null);
  const bottomSheetRef = useRef<BottomSheetRef>(null);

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
            case 'csQueryInitiation':
              return (
                <View style={styles.csQueryInitiationWrapper}>
                  <StyledText variant="b2-m">{item.content.text}</StyledText>
                </View>
              );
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

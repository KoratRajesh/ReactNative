/* eslint-disable @typescript-eslint/no-empty-function */
import { FlashList } from '@shopify/flash-list';

import UserSentMessageWithGesture from '../UserSentMessageWithGesture';
import { TimeTag } from '../../../../components';

import { useCSChatMessagesQuery, useUserDetailsQuery } from '@hooks';

import { getCSMessageType } from '../../../../utils';

import styles from './styles';
import { gridSystem } from '@foundation';

import type { Props } from './types';
import { useUpdateLastReadTimeMutation } from '@hooks';
import { useEffect, useRef } from 'react';
import { View } from 'react-native';
import { BottomSheetRef } from '@components';
import { InviteConnectionsBottomSheet } from '@navigation/flows/PostOnboarding/components';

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

  const bottomSheetRef = useRef<BottomSheetRef>(null);

  useEffect(() => {
    mutate({
      chatRoomId: chatRoomId,
      isCustomerSupport: true,
    });
  }, [chatRoomId, data, mutate]);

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
    <>
      <FlashList
        inverted
        contentContainerStyle={styles.list}
        data={messagesList}
        estimatedItemSize={40}
        getItemType={getCSMessageType}
        initialScrollIndex={0}
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) => {
          switch (item.type) {
            case 'dateStamp':
              return <TimeTag timestamp={item.time} />;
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
        onDismiss={() => {
          console.log('');
        }}
      />
    </>
  );
};

export default MessageList;

import { AnalyticsManager, EventEnum } from '@managers';
import { ArrowIcon, BaseButton, Show } from '@components';
import {
  ChatInputBox,
  ChatInputBoxReplyTag,
} from '../../../../../../components';
import { Logger, createTextMessage } from '@utils';
import type {
  MatchUserActionMessage,
  MediaMessage,
  TextMessage,
  UserSentMessage,
} from '@types';
import { dimensions, gridSystem } from '@foundation';
import { useSendCSMessageMutation, useUserDetailsQuery } from '@hooks';

import { ChatInputboxRef } from '@navigation/flows/PostOnboarding/components/chat/ChatInputBox/types';
import { ImageSendButton } from '../../../../components';
import { NavigationProp } from '../../types';
import type { Props } from './types';
import { View } from 'react-native';
import { createMediaMessage } from '../../../../utils';
import styles from './styles';
import { useNavigation } from '@react-navigation/native';
import { useRef } from 'react';
import { useReply } from '../../../../providers';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const CHAT_BUBBLE_WIDTH = gridSystem.screenGrid.getWidthByColumns(4);
const MIN_BOTTOM_PADDING = dimensions[5];

const InputBox = ({ chatRoomId }: Props) => {
  const { bottom } = useSafeAreaInsets();
  const wrapperStyle = {
    paddingBottom: Math.max(MIN_BOTTOM_PADDING, bottom),
  };
  const textInputRef = useRef<ChatInputboxRef>(null);
  const [replyDetails, dispatchReply] = useReply();
  const hasReply = Object.keys(replyDetails).length > 0;
  const clearReply = () => dispatchReply({ type: 'clear' });
  const navigation = useNavigation<NavigationProp>();

  const { data: userId } = useUserDetailsQuery({
    select: (data) => data.userId,
    notifyOnChangeProps: ['data'],
  });

  const { data: isOnboardingComplete } = useUserDetailsQuery({
    select: (data) => data.isOnboardingComplete,
  });

  const { mutate } = useSendCSMessageMutation({ onMutate: clearReply });
  const sendMessage = (messageText: string) => {
    if (!chatRoomId) {
      const error = new Error(
        'Cannot send message since CS chat room ID is not available.'
      );
      Logger.error({ error });

      // throw error;
    }

    if (!userId) {
      const error = new Error(
        'Cannot send message since self user ID is not available.'
      );
      Logger.error({ error });
      // throw error;
    }

    const message = hasReply
      ? createTextMessage({
          content: messageText,
          senderId: userId ?? 0,
          type: 'textReply',
          reply: replyDetails.message as
            | TextMessage
            | MediaMessage
            | MatchUserActionMessage,
        })
      : createTextMessage({
          content: messageText,
          senderId: userId ?? 0,
          type: 'text',
        });

    mutate({ chatRoomId: chatRoomId ?? '', message, sentFrom: 'CHATROOM' });
  };

  const sendImage = (localImagePath: string) => {
    if (!chatRoomId) {
      const error = new Error(
        'Cannot send message since CS chat room ID is not available.'
      );
      Logger.error({ error });
      throw error;
    }

    if (!userId) {
      const error = new Error(
        'Cannot send message since self user ID is not available.'
      );
      Logger.error({ error });
      throw error;
    }

    const message = replyDetails.message
      ? createMediaMessage({
          content: [{ url: localImagePath, type: 'image' }],
          senderId: userId,
          type: 'mediaReply',
          reply: replyDetails.message as
            | TextMessage
            | MediaMessage
            | MatchUserActionMessage,
          width: CHAT_BUBBLE_WIDTH,
        })
      : createMediaMessage({
          content: [{ url: localImagePath, type: 'image', caption: '' }],
          senderId: userId,
          type: 'media',
          width: CHAT_BUBBLE_WIDTH,
        });

    mutate({ chatRoomId, message, sentFrom: 'CHATROOM' });
  };

  const renderedReplyTag = hasReply ? (
    <View style={styles.replyAndDividerWrapper}>
      <ChatInputBoxReplyTag
        reply={replyDetails?.message as UserSentMessage}
        senderName={replyDetails?.senderName as string}
        onClear={clearReply}
      />
      <View style={styles.divider} />
    </View>
  ) : null;

  const navigateToFAQ = () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.Chatroom,
      eventName: 'Schmooze boo - query button',
    });
    navigation.navigate('FAQ');
  };

  return (
    <View style={[styles.wrapper, styles.shadowWrapper, wrapperStyle]}>
      <Show when={!!isOnboardingComplete}>
        <View style={styles.buttonWrapper}>
          <BaseButton
            icon={<ArrowIcon size={dimensions[3]} />}
            iconPosition="right"
            label="🙋🏻 FAQs"
            size="xs"
            onPress={navigateToFAQ}
          />
        </View>
      </Show>
      <View
        style={{
          height: 48,
        }}
      >
        <ChatInputBox
          ref={textInputRef}
          otherRenderedMessageOptions={
            <View style={styles.imageIconWrapper}>
              <ImageSendButton onSend={sendImage} />
            </View>
          }
          onSend={sendMessage}
        >
          {renderedReplyTag}
        </ChatInputBox>
      </View>
    </View>
  );
};

export default InputBox;

import { View } from 'react-native';

import { IconButton, ThunderBoltIcon } from '@components';
import { ChatInputBox } from '../../../../components';

import { useToast } from '@providers';
import { useSendMessageMutation, useUserDetailsQuery } from '@hooks';

import { createTextMessage } from '@utils';

import styles from './styles';
import { dimensions } from '@foundation';

import type { BaseTextInputBoxProps, Props } from './types';

const TextInputBox = ({
  chatRoomId,
  matchName,
  onSendSuccess,
  onFocus,
}: Props) => {
  const { data: selfUserId } = useUserDetailsQuery({
    select: (data) => data.userId,
    notifyOnChangeProps: ['data'],
  });

  const showToast = useToast();
  const messageSentHandler = () => {
    onSendSuccess();
    showToast({
      label: `Message sent to ${matchName}`,
      type: 'message',
    });
  };

  return (
    <View style={styles.wrapper}>
      <BaseTextInputBox
        chatRoomId={chatRoomId}
        selfUserId={selfUserId ?? -1}
        onFocus={onFocus}
        onSendSuccess={messageSentHandler}
      />
    </View>
  );
};

const BaseTextInputBox = ({
  chatRoomId,
  selfUserId,
  onFocus,
  onSendSuccess,
}: BaseTextInputBoxProps) => {
  const { mutate } = useSendMessageMutation({ onSuccess: onSendSuccess });
  const sendTextMessage = (messageText: string) => {
    if (messageText.length > 0) {
      const message = createTextMessage({
        content: messageText,
        senderId: selfUserId,
        type: 'text',
      });

      mutate({ message, chatRoomId });
    }
  };

  return (
    <ChatInputBox
      leftSlot={
        <IconButton
          colorScheme="green"
          icon={<ThunderBoltIcon size={dimensions[4]} />}
          size="md"
        />
      }
      onFocus={onFocus}
      onSend={sendTextMessage}
    />
  );
};

export default TextInputBox;

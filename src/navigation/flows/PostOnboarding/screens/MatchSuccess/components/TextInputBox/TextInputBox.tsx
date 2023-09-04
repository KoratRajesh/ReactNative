import { View } from 'react-native';

import { IconButton, ThunderBoltIcon } from '@components';
import { ChatInputBox } from '../../../../components';

import { useSendMessageMutation, useUserDetailsQuery } from '@hooks';

import { createTextMessage } from '@utils';

import styles from './styles';
import { dimensions } from '@foundation';
import Toast from 'react-native-toast-message';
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

  const messageSentHandler = () => {
    onSendSuccess();
    Toast.show({
      type: 'customToast',
      text1: `Message sent to ${matchName}!`,
      props: {
        imageSource: require('@images/common/mail.webp'),
      },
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
  const { mutate } = useSendMessageMutation({ onMutate: onSendSuccess });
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

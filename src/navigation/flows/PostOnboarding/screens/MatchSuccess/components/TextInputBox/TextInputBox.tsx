import { useEffect, useReducer, useState } from 'react';
import { View } from 'react-native';

import { Show, Tooltip } from '@components';
import { ChatInputBox } from '../../../../components';

import { useToast } from '@providers';
import { useSendMessageMutation, useUserDetailsQuery } from '@hooks';

import { createTextMessage } from '@utils';

import styles from './styles';

import type { BaseTextInputBoxProps, Props } from './types';

const TextInputBox = ({ chatRoomId, matchName, onSendSuccess }: Props) => {
  const [isTooltipVisible, setIsTooltipVisible] = useState(false);
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      setIsTooltipVisible(true);
    }, 2000);

    return () => clearTimeout(timeoutId);
  }, []);

  const { data: selfUserId } = useUserDetailsQuery({
    select: (data) => data.userId,
    notifyOnChangeProps: ['data'],
  });

  const [isInputFocusedOnce, turnOnFocusState] = useReducer(() => true, false);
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
      <Show when={!isInputFocusedOnce && isTooltipVisible}>
        <Tooltip colorScheme="yellow" label="Not sure what to say first?" />
      </Show>
      <BaseTextInputBox
        chatRoomId={chatRoomId}
        selfUserId={selfUserId ?? -1}
        onFocus={turnOnFocusState}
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

  return <ChatInputBox onFocus={onFocus} onSend={sendTextMessage} />;
};

export default TextInputBox;

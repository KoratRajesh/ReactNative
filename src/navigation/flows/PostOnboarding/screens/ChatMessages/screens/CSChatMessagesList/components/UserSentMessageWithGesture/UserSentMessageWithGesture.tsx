import { ChatGestureDetector, UserSentMessage } from '../../../../components';

import { useReplyDetailsDispatcher } from '../../../../providers';

import styles from './styles';

import type { Props } from './types';

const Message = ({ data, otherUserName, selfUserId }: Props) => {
  const isSentBySelf = data.senderId === selfUserId;
  const dispatchReply = useReplyDetailsDispatcher();
  const setReply = () => {
    dispatchReply({
      message: data,
      senderName: isSentBySelf ? 'You' : otherUserName,
      type: 'setReply',
    });
  };

  return (
    <ChatGestureDetector
      style={{
        ...styles.wrapper,
        ...(isSentBySelf ? styles.selfWrapper : styles.otherUserWrapper),
      }}
      onSwipe={setReply}
    >
      <UserSentMessage
        message={data}
        otherUserName={otherUserName}
        selfUserId={selfUserId}
      />
    </ChatGestureDetector>
  );
};

export default Message;

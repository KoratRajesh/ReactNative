import { ChatGestureDetector, UserSentMessage } from '../../../../components';

import styles from './styles';

import type { Props } from './types';

const Message = ({
  data,
  otherUserName,
  selfUserId,
  onRetry,
  onClickAppAction,
  onGenerateLinkPreview,
}: Props) => {
  const isSentBySelf = data.senderId === selfUserId;
  // const dispatchReply = useReplyDetailsDispatcher();
  // const setReply = () => {
  //   dispatchReply({
  //     message: data,
  //     senderName: isSentBySelf ? 'You' : otherUserName,
  //     type: 'setReply',
  //   });
  // };

  return (
    <ChatGestureDetector
      style={{
        ...styles.wrapper,
        ...(isSentBySelf ? styles.selfWrapper : styles.otherUserWrapper),
      }}
    >
      <UserSentMessage
        message={data}
        otherUserName={otherUserName}
        selfUserId={selfUserId}
        onClickAppAction={onClickAppAction}
        onGenerateLinkPreview={onGenerateLinkPreview}
        onRetry={onRetry}
      />
    </ChatGestureDetector>
  );
};

export default Message;

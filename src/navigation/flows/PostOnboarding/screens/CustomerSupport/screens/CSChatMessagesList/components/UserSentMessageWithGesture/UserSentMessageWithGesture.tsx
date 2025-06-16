import type { Props } from './types';
import styles from './styles';
import {
  ChatGestureDetector,
  UserSentMessage,
} from '@navigation/flows/PostOnboarding/screens/ChatMessages/components';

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
        chatRoomId={''}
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

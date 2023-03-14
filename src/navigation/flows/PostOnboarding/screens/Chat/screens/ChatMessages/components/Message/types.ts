import type { ChatRoom, ChatRoomUser, Message, UserSentMessage } from '@types';

interface Props {
  chatRoomId: ChatRoom['chatRoomId'];
  data: Message;
  otherUserName: string;
  selfUserId: number;
  otherUserDetails?: ChatRoomUser;
  selfUserDetails?: ChatRoomUser;
  selfUserName: string;
}

interface UserSentMessageProps extends Omit<Props, 'data'> {
  message: UserSentMessage;
}

export type { Props, UserSentMessageProps };

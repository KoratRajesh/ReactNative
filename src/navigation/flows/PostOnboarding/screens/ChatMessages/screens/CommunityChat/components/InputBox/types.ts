import { Community } from '@hooks';

export interface Props {
  chatRoomId: Community['chatroomId'];
  chatroomIdentifier: Community['chatroomIdentifier'];
  presentEditSheet: () => void;
  onSendMessage: () => void;
}

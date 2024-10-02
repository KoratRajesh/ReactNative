import { Community } from '@hooks';

export interface Props {
  chatRoomId: Community['chatroomId'];
  presentEditSheet: () => void;
}

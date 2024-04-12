import type { ChatRoom } from '@types';

export interface Props {
  chatRoomId: ChatRoom['chatRoomId'];
  navigateToEditProfile: () => void;
  navigateToVerifyProfile: () => void;
}

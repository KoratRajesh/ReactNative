import type { ChatRoom } from '@types';

export interface Props {
  chatList: ChatRoom[];
  selectedRooms: Map<ChatRoom['chatRoomId'], ChatRoom>;
  onSelect: (room: ChatRoom) => void;
  onPressSearch: () => void;
  totalCount: number;
}

import type { ReactNode } from 'react';

import type { ChatRoom } from '@types';

export interface Props {
  chatList: ChatRoom[];
  children?: ReactNode;
  selectedRooms: Map<ChatRoom['chatRoomId'], ChatRoom>;
  onSelect: (room: ChatRoom) => void;
}

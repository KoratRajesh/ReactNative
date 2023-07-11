import { Chatroom } from '@db';

import type { ChatRoom, Message } from '@types';

export interface Props {
  data: Chatroom[];
  onTilePress: (args: {
    chatRoomId: ChatRoom['chatRoomId'];
    lastMessage?: Message | null;
  }) => void;
}

import type { MnOChatRoom } from '@hooks';

import type { ChatRoom, FriendChatRoom, Message } from '@types';

export interface Props {
  data: Omit<FriendChatRoom, 'type'>[] | Omit<MnOChatRoom, 'type'>[];
  onTilePress: (args: {
    chatRoomId: ChatRoom['chatRoomId'];
    lastMessage?: Message | null;
  }) => void;
}

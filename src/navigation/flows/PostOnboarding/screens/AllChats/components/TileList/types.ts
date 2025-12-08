import type { ChatRoom, Message } from '@types';

export interface Props {
  data: ChatRoom[];
  onTilePress: (args: {
    chatRoomId: ChatRoom['chatRoomId'];
    lastMessage?: Message | null;
    chatRoomData?: ChatRoom;
    userName?: string;
    userId?: number;
  }) => void;
  onSearchTermChange?: (term: string) => void;
  searchTerm?: string;
  onEndReached?: () => void;
  isLoadingMore?: boolean;
}

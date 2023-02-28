import type { CustomerSupportChatRoom } from './CustomerSupportChatRoom';
import type { FriendChatRoom } from './FriendChatRoom';
import type { GoldenMatchChatRoom } from './GoldenMatchChatRoom';
import type { MatchChatRoom } from './MatchChatRoom';
import type { OutreachChatRoom } from './OutreachChatRoom';

export type ChatRoom =
  | CustomerSupportChatRoom
  | FriendChatRoom
  | GoldenMatchChatRoom
  | MatchChatRoom
  | OutreachChatRoom;

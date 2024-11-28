import type { CustomerSupportChatRoom } from './CustomerSupportChatRoom';
import { ExternalChatroom } from './ExternalChatroom';
import type { FriendChatRoom } from './FriendChatRoom';
import type { GoldenMatchChatRoom } from './GoldenMatchChatRoom';
import type { MatchChatRoom } from './MatchChatRoom';
import type { OutreachChatRoom } from './OutreachChatRoom';
import type { RewardsChatroom } from './RewardsChatroom';

export type ChatRoom =
  | CustomerSupportChatRoom
  | FriendChatRoom
  | GoldenMatchChatRoom
  | MatchChatRoom
  | OutreachChatRoom
  | ExternalChatroom
  | RewardsChatroom;

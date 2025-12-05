import type { MatchActionType, UserSentMessage } from '@types';

export interface Props {
  createdAtTimestamp: number;
  isMessageSentBySelf: boolean;
  name: string;
  profilePicUrl?: string;
  isUnread: boolean;
  isDeleted?: boolean;
  isCatfish?: boolean;
  otherUserId: number;
  lastMessageDetails?: UserSentMessage | null;
  matchtype?: MatchActionType;
  isExpired?: boolean;
}

export interface MessageIconsRowProps {
  isSentBySelf: boolean;
  lastMessageDetails: UserSentMessage;
}

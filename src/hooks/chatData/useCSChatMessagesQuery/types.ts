import type { DateStampMessage, UserSentMessage } from '@types';

export type CSChatRoomMessage = UserSentMessage | DateStampMessage;

export interface Args {
  chatRoomId?: string;
  mediaPreviewWidth: number;
}

export interface useRoomMessageSubscriptionArgs {
  chatRoomId?: string;
  mediaPreviewWidth: number;
}

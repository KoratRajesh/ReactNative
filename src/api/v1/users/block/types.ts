import { UserSentMessage } from '@types';

export type BlockReportPayload = {
  userId: number;
  reportReason?: string;
  reportSubReason?: string;
  isReport?: boolean;
  reportedFromFlow?: string;
  authToken: string;
  reportReasonMoreText?: string;
  meta?: BlockUserMeta;
};

export type BlockUserMeta = {
  messageId: string;
  message_text: string;
  message_type?: UserSentMessage['type'];
};

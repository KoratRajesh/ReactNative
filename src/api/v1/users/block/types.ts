import { AvailableItemRaw } from '@api/v1/products/types';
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

export type ReportMatchAPIResponse = {
  success: boolean;
  data: {
    purchased_item_details?: AvailableItemRaw;
  };
};

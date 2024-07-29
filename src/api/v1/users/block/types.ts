export type BlockReportPayload = {
  userId: number;
  reportReason?: string;
  reportSubReason?: string;
  isReport?: boolean;
  reportedFromFlow?: string;
  authToken: string;
  reportReasonMoreText?: string;
};

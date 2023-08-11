export type BlockReportPayload = {
  userId: number;
  reportReason?: string;
  isReport?: boolean;
  reportedFromFlow?: string;
  authToken: string;
  abortSignal?: AbortSignal;
};

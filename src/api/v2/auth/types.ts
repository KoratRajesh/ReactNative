export type DeleteAccountPayload = {
  reason?: string;
  event: 'SOFT_DELETE' | 'DELETE_FEEDBACK' | 'RESET';
  reasonMoreText?: string;
  authToken: string;
};

import type { UserSentMessage } from '@types';

export interface Props {
  reply: UserSentMessage;
  senderName: string;
  onClear: () => void;
}

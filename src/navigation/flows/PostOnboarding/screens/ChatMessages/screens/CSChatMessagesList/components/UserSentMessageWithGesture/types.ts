import type { UserSentMessage } from '@types';

interface Props {
  data: UserSentMessage;
  otherUserName: string;
  selfUserId: number;
  onRetry: () => void;
}

export type { Props };

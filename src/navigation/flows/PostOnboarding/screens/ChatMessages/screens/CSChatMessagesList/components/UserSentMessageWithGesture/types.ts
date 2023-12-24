import type { UserSentMessage } from '@types';

interface Props {
  data: UserSentMessage;
  otherUserName: string;
  selfUserId: number;
  onRetry: () => Promise<void>;
  onClickAppAction: (action: string) => void;
}

export type { Props };

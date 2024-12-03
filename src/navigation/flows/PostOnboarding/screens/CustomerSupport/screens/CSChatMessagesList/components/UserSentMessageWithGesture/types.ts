import type { UserSentMessage } from '@types';

interface Props {
  data: UserSentMessage;
  otherUserName: string;
  selfUserId: number;
  onRetry: () => Promise<void>;
  onClickAppAction: (action: string) => void;
  onGenerateLinkPreview: (message: UserSentMessage) => void;
  isCommunityChat?: boolean;
}

export type { Props };

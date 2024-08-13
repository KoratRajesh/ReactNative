import type { UserSentMessage } from '@types';

export interface Props {
  message: UserSentMessage;
  otherUserName: string;
  selfId: number;
  onGenerateLinkPreview: (message: UserSentMessage) => void;
  matchProfilePhoto?: string;
  onPressReply: () => void;
  onPressResend?: () => void;
  isMessageResending: boolean;
}

export interface GifProps {
  id: string;
  messageId: string;
}

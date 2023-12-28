import type { UserSentMessage } from '@types';

export interface Props {
  message: UserSentMessage;
  otherUserName: string;
  selfId: number;
  onGenerateLinkPreview: (message: UserSentMessage) => void;
}

export interface GifProps {
  id: string;
}

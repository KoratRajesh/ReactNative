import type { UserSentMessage } from '@types';

export interface Props {
  message: UserSentMessage;
  messageSenderName: string;
  onReply: () => void;
  isCommunityChat: boolean;
  onCopy?:()=>void;
}

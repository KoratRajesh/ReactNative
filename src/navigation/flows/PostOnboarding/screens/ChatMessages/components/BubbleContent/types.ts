import type { UserSentMessage } from '@types';

export interface Props {
  message: UserSentMessage;
  otherUserName: string;
  selfId: number;
  selfName: string;
}

export interface GifProps {
  id: string;
}

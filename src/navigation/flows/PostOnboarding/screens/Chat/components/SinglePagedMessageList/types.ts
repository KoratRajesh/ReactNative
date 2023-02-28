import type { Message } from '@types';

interface Props {
  messages: Message[];
  otherUserName: string;
  selfUserId: number;
  selfUserName: string;
}

export type { Props };

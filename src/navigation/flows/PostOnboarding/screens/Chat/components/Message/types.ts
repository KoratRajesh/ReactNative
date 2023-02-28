import type { Message } from '@types';

interface Props {
  data: Message;
  otherUserName: string;
  selfUserId: number;
  selfUserName: string;
}

export type { Props };

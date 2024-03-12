import type { MessageBase } from './MessageBase';

interface DateStampMessage extends Pick<MessageBase, 'type'> {
  type: 'dateStamp';
  time: number;
  messageId: string;
}

export type { DateStampMessage };

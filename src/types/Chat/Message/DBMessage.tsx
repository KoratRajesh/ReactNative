import { Message as ChatMessage } from '@types';
export type DBMessage = {
  chatroomId: string;
  chatMessage: string;
  messageId: string;
  status: string;
  createdAt: number;
  updatedAt: number;
  type: string;
  jsonMessage: ChatMessage;
  appsideTimestamp?: number;
  senderSeqNumber?: number;
};

export type DBMessageV2 = DBMessage & {
  isNewDay: boolean;
  jsonMessage: ChatMessage;
};

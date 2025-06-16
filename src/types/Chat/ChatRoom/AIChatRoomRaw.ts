import { ChatRoomRaw } from './ChatRoomRaw';

export type AIChatRoomRaw = Omit<ChatRoomRaw, 'type'> & {
  bot_type: string;
  current_conversation_id: string;
};

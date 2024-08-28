import { CamelCasedPropertiesDeep } from 'type-fest';

export type ChatAssistantResponseRaw = {
  sender: number;
  session_id: string;
  chatroom_id: string;
  created_at: number;
  updated_at: number;
  content: {
    text: string;
    image: string;
  };
  message_id: string;
};

export type ChatAssistantResponse =
  CamelCasedPropertiesDeep<ChatAssistantResponseRaw>;

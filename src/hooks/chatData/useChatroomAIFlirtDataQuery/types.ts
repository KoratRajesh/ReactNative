import { CamelCasedPropertiesDeep } from 'type-fest';

export type AIFlirtResponseRaw = {
  sender: number;
  pickup_line_tone: string;
  session_id: string;
  chatroom_id: string;
  created_at: number;
  updated_at: number;
  content: {
    text: string;
    image: string;
  };
  message_id: string;
  input_category?: string;
};

export type AIFlirtResponse = CamelCasedPropertiesDeep<AIFlirtResponseRaw>;

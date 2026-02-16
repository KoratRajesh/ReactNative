import { CamelCasedPropertiesDeep } from 'type-fest';
import { MediaRaw } from '@types';

export type AIChatroomRawResponse = {
  data: {
    is_feature_enabled: boolean;
    chatroom_details?: {
      chatroom_type: string;
      chatroom_meta?: {
        cupid: { chatroom_id: string; image: string };
        roast: {
          chatroom_id: string;
          image: string;
        };
        rant: {
          chatroom_id: string;
          image: string;
        };
        sexual_wellness: {
          chatroom_id: string;
          image: string;
        };
      };
    };
  };
};

export type GetUserPromptFeedbackRawResponse = {
  success: boolean;
  data: {
    feedback: string;
    answer_type: 'feedback' | 'answer_suggestion';
  };
};

export type GetUserPromptFeedbackPayload = {
  authToken: string;
  prompt: string;
  response: string;
};

export type CreateAIBotV2ChatroomPayload = {
  persona_id: number;
};

export type CreateAIBotV2ChatroomResponseRaw = {
  success: boolean;
  data: {
    chatroom_id: string;
  };
};

export type CreateAIBotV2ChatroomResponse = CamelCasedPropertiesDeep<
  CreateAIBotV2ChatroomResponseRaw['data']
>;

export type GetPersonasRawResponse = {
  data: {
    personas: PersonaRaw[];
  };
};

export type PersonaRaw = {
  persona_id: number;
  persona_name: string;
  persona_image: string;
  personality_details: {
    persona_type: string;
    topics: string;
    introduction: string;
  };
  voice_agent_details: {
    voice_enabled: boolean;
    voice_agent_id: string;
  };
  message_suggestions: string[];
  has_free_call_seconds: boolean;
};

export type GetPersonasResponse = CamelCasedPropertiesDeep<
  GetPersonasRawResponse['data']['personas']
>;

export type Persona = CamelCasedPropertiesDeep<PersonaRaw>;
export type AIBotV2MessageSuggestionsRawResponse = {
  message_suggestions: {
    [key: string]: string[];
  };
};

export type AIBotV2MessageSuggestionsResponse = CamelCasedPropertiesDeep<
  AIBotV2MessageSuggestionsRawResponse['message_suggestions']
>;
type ContentTypeRaw = 'text' | 'media';
export type AIBotV2MessageRaw = {
  chatroom_id: string;
  content: {
    text: string | null;
    media?: MediaRaw[];
  };
  content_type: ContentTypeRaw;
  message_id: string;
  meta?: Partial<{
    reply: { parent_message_id: string; original_message?: AIBotV2MessageRaw };
  }>;
  meta_type?: 'text' | 'reply';
  type: 'text' | 'reply' | 'media';
  conversation_id?: string;
  persona_type?: string;
  created_at: number;
  updated_at: number;
  persona_id: number;
  sender: number;
};
export type AIBotV2Message = CamelCasedPropertiesDeep<AIBotV2MessageRaw>;

export type StartAIBotCallPayload = {
  persona_id: number;
  conversation_id: string;
};
export type EndAIBotCallPayload = {
  conversation_id: string;
  persona_id: number;
};

export type SendAIBotCallFeedbackPayload = {
  conversation_id: string;
  persona_id: number;
  feedback_type: 'like' | 'dislike';
  feedback_text?: string;
  feedback_reasons?: string[];
};

export type GeneratePhotoCaptionsRawResponse = {
  success: boolean;
  data: {
    captions: string[];
  };
};

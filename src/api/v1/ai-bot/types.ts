import { CamelCasedPropertiesDeep } from 'type-fest';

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
    title: string;
    introduction: string;
  };
  voice_agent_details: {
    voice_enabled: boolean;
    voice_agent_id: number;
  };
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

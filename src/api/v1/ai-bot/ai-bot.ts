import {
  AIBotV2MessageRaw,
  AIBotV2MessageSuggestionsRawResponse,
  AIChatroomRawResponse,
  CreateAIBotV2ChatroomPayload,
  CreateAIBotV2ChatroomResponse,
  CreateAIBotV2ChatroomResponseRaw,
  EndAIBotCallPayload,
  GetPersonasRawResponse,
  GetPersonasResponse,
  GeneratePhotoCaptionsRawResponse,
  GetUserPromptFeedbackPayload,
  GetUserPromptFeedbackRawResponse,
  SendAIBotCallFeedbackPayload,
  StartAIBotCallPayload,
} from './types';
import {
  CreateGenieChatRoomParams,
  CreateGenieChatRoomResponse,
  GenieMessageActionParams,
  GenieMessageModelRaw,
  RetryMessageParams,
  SendMessageAPIPayload,
  SendMessageAPIRawPayload,
  SendMessageAPIResponse,
} from '../chat/send/types';
import { fetcher, getHeaders } from '@api/utils';
import {
  getRawContentType,
  getRawMetaType,
  parseContent,
  parseMeta,
} from '../chat/send/utils';

const BASE_PATH = `/ai-bot/v1`;
const sendMessageToBot = async ({
  abortSignal,
  authToken,
  chatRoomId,
  conversationId,
  message,
  isRetry,
  botType,
}: SendMessageAPIPayload) => {
  const contentType = getRawContentType(message.type);
  const metaType = getRawMetaType(message.type);

  const payload: SendMessageAPIRawPayload = {
    chatroom_id: chatRoomId,
    content: parseContent(message),
    content_type: contentType,
    message_id: message.messageId,
    meta: parseMeta(message),
    meta_type: metaType,
    type: metaType ?? contentType,
    conversation_id: conversationId,
    bot_type: botType,
  };
  if (isRetry) {
    payload['created_at'] = message.createdAt;
    payload['updated_at'] = Date.now();
  }
  const body = JSON.stringify(payload);

  const { success, data } = await fetcher<SendMessageAPIResponse>(
    `${BASE_PATH}/chat/send`,
    {
      body,
      headers: getHeaders({ authToken }),
      method: 'POST',
      signal: abortSignal,
    }
  );

  if (!success) {
    throw new Error(
      `
      Failed to send message in chatroom ${chatRoomId}:
      ${JSON.stringify(message)}
      `
    );
  }
  if (data) {
    return data;
  }
};

const sendAnswerReaction = () => {};

const sendFeedback = async ({
  chatroomId,
  messageId,
  feedbackText,
  authToken,
}) => {
  const response = await fetcher<{ success: boolean }>(
    `${BASE_PATH}/chat/send/feedback`,
    {
      body: JSON.stringify({
        chatroom_id: chatroomId,
        message_id: messageId,
        feedback_text: feedbackText,
      }),
      headers: getHeaders({ authToken: authToken }),
      method: 'POST',
    }
  );
  return response;
};

const regenerateMessage = async ({
  authToken,
  messageId,
}: {
  authToken: string;
  messageId: string;
}) => {
  const response = await fetcher<{ success: string }>(
    `${BASE_PATH}/regenerate`,
    {
      method: 'POST',
      headers: getHeaders({ authToken }),
      body: JSON.stringify({
        message_id: messageId,
      }),
    }
  );
  return response;
};

const clearConversation = async ({
  chatroomId,
  authToken,
}: {
  chatroomId: string;
  authToken: string;
}) => {
  const response = await fetcher<{ success: boolean }>(
    `${BASE_PATH}/clear/${chatroomId}`,
    {
      method: 'POST',
      headers: getHeaders({ authToken }),
    }
  );
  return response;
};

const createAIBotChatroom = async ({ authToken }: { authToken: string }) => {
  const { data } = await fetcher<AIChatroomRawResponse>(
    `${BASE_PATH}/init/create`,
    {
      method: 'POST',
      headers: getHeaders({ authToken }),
    }
  );
  return mapResponseToData({ data });
};

const initBotApi = async ({ authToken }: { authToken: string }) => {
  const { data } = await fetcher<AIChatroomRawResponse>(`${BASE_PATH}/init/`, {
    method: 'GET',
    headers: getHeaders({ authToken }),
  });

  return mapResponseToData({ data });
};

const mapResponseToData = ({
  data,
}: {
  data: AIChatroomRawResponse['data'];
}) => {
  return {
    data: {
      isFeatureEnabled: data.is_feature_enabled,
      chatroomDetails: {
        chatroomType: data.chatroom_details
          ? data.chatroom_details.chatroom_type
          : '',
        chatroomMeta: data.chatroom_details?.chatroom_meta
          ? {
              cupid: data.chatroom_details.chatroom_meta.cupid
                ? {
                    chatroomId: data.chatroom_details.chatroom_meta.cupid
                      ? data.chatroom_details.chatroom_meta.cupid.chatroom_id
                      : '',
                    image: data.chatroom_details.chatroom_meta.cupid.image,
                  }
                : {},
              roast: data.chatroom_details.chatroom_meta.roast
                ? {
                    chatroomId: data.chatroom_details.chatroom_meta.roast
                      ? data.chatroom_details.chatroom_meta.roast.chatroom_id
                      : '',
                    image: data.chatroom_details.chatroom_meta.roast.image,
                  }
                : {},
              rant: data.chatroom_details.chatroom_meta.rant
                ? {
                    chatroomId: data.chatroom_details.chatroom_meta.rant
                      ? data.chatroom_details.chatroom_meta.rant.chatroom_id
                      : '',
                    image: data.chatroom_details.chatroom_meta.rant.image,
                  }
                : {},
              sexualWellness: data.chatroom_details.chatroom_meta
                .sexual_wellness
                ? {
                    chatroomId: data.chatroom_details.chatroom_meta
                      .sexual_wellness
                      ? data.chatroom_details.chatroom_meta.sexual_wellness
                          .chatroom_id
                      : '',
                    image:
                      data.chatroom_details.chatroom_meta.sexual_wellness.image,
                  }
                : {},
            }
          : {},
      },
    },
  };
};

const getPrompts = async ({ authToken }) => {
  const { data } = await fetcher<{
    data: {
      topic_prompts: {
        roast: { topic: string; question: string }[];
        rant: { topic: string; question: string }[];
        cupid: { topic: string; question: string }[];
        sexual_wellness: { topic: string; question: string }[];
      };
      questions: {
        roast: string[];
        rant: string[];
        cupid: string[];
        sexual_wellness: string[];
      };
    };
  }>(`${BASE_PATH}/init/prompts/`, {
    method: 'GET',
    headers: getHeaders({ authToken }),
  });
  return {
    topicPrompts: {
      roast: data?.topic_prompts?.roast ?? [],
      rant: data?.topic_prompts?.rant ?? [],
      cupid: data?.topic_prompts?.cupid ?? [],
      sexualWellness: data?.topic_prompts?.sexual_wellness ?? [],
    },
    questions: {
      roast: data?.questions?.roast ?? [],
      rant: data?.questions?.rant ?? [],
      cupid: data?.questions?.cupid ?? [],
      sexualWellness: data?.questions?.sexual_wellness ?? [],
    },
  };
};

export const rechargeMessageLimit = async ({
  botType,
  chatroomId,
}: {
  botType: string;
  chatroomId: string;
}) => {
  const response = await fetcher(`${BASE_PATH}/chat/recharge/message-limit`, {
    method: 'POST',
    body: JSON.stringify({
      bot_type: botType,
      chatroom_id: chatroomId,
    }),
  });
  return response;
};

export const getUserPromptFeedback = async ({
  authToken,
  prompt,
  response: promptResponse,
}: GetUserPromptFeedbackPayload) => {
  const { data } = await fetcher<GetUserPromptFeedbackRawResponse>(
    `${BASE_PATH}/profile-assistant/feedback/bio-prompt`,
    {
      method: 'POST',
      headers: getHeaders({ authToken }),
      body: JSON.stringify({ prompt, response: promptResponse }),
    }
  );
  return data;
};

const sendGenieMessage = async (payload: GenieMessageModelRaw) => {
  const { data } = await fetcher('/ai-bot/v1/genie/message/send', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  return data;
};

const createChatRoom = async ({
  matchChatRoomId,
}: CreateGenieChatRoomParams) => {
  const { data } = await fetcher<CreateGenieChatRoomResponse>(
    '/ai-bot/v1/genie/chatroom/create',
    {
      method: 'POST',
      body: JSON.stringify({ match_chatroom_id: matchChatRoomId }),
    }
  );
  return data;
};

const retryMessage = async (payload: RetryMessageParams) => {
  const { data } = await fetcher('/ai-bot/v1/genie/message/retry', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  return data;
};

const genieMessageAction = async (payload: GenieMessageActionParams) => {
  const { success } = await fetcher<{ success: boolean }>(
    '/ai-bot/v1/genie/message/action',
    {
      method: 'POST',
      body: JSON.stringify(payload),
    }
  );
  return success;
};

const getGeneiResponseLanguage = async () => {
  const { data } = await fetcher('/ai-bot/v1/genie/preferences', {
    method: 'GET',
  });
  return data;
};
const setGeneiResponseLanguage = async (payload: { languages: string[] }) => {
  const { data } = await fetcher('/ai-bot/v1/genie/preferences', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  return data;
};

const getPersonas = async (): Promise<GetPersonasResponse> => {
  const { data } = await fetcher<GetPersonasRawResponse>(
    '/ai-bot/v1/ai-companion/personas',
    {
      method: 'GET',
    }
  );
  const personas: GetPersonasResponse = (data?.personas ?? []).map(
    (persona) => ({
      personaId: persona.persona_id,
      personaName: persona.persona_name,
      personaImage: persona.persona_image,
      personalityDetails: {
        personaType: persona.personality_details.persona_type,
        topics: persona.personality_details.topics,
        introduction: persona.personality_details.introduction,
      },
      voiceAgentDetails: {
        voiceEnabled: persona.voice_agent_details.voice_enabled,
        voiceAgentId: persona.voice_agent_details.voice_agent_id,
      },
      messageSuggestions: persona.message_suggestions ?? [],
      hasFreeCallSeconds: persona.has_free_call_seconds,
    })
  );
  return personas;
};
const createAIBotV2Chatroom = async (
  payload: CreateAIBotV2ChatroomPayload
): Promise<CreateAIBotV2ChatroomResponse> => {
  const { data } = await fetcher<CreateAIBotV2ChatroomResponseRaw>(
    '/ai-bot/v1/ai-companion/chatroom/create',
    {
      method: 'POST',
      body: JSON.stringify(payload),
    }
  );
  return {
    chatroomId: data.chatroom_id,
  };
};
const getAIBotV2MessageSuggestions = async () => {
  const { data } = await fetcher<{
    data: AIBotV2MessageSuggestionsRawResponse;
  }>('/ai-bot/v1/ai-companion/chatroom/message-suggestions');
  return data?.message_suggestions ?? {};
};
const sendAIBotV2Message = async (payload: AIBotV2MessageRaw) => {
  const { success } = await fetcher<{ success: boolean }>(
    '/ai-bot/v1/ai-companion/chatroom/message/send',
    {
      method: 'POST',
      body: JSON.stringify(payload),
    }
  );
  return success;
};

const startAIBotCall = async (payload: StartAIBotCallPayload) => {
  const { success } = await fetcher<{ success: boolean }>(
    '/ai-bot/v1/ai-companion/chatroom/call/start',
    {
      method: 'POST',
      body: JSON.stringify(payload),
    }
  );
  return success;
};

const endAIBotCall = async (payload: EndAIBotCallPayload) => {
  const { success } = await fetcher<{ success: boolean }>(
    '/ai-bot/v1/ai-companion/chatroom/call/end',
    {
      method: 'POST',
      body: JSON.stringify(payload),
    }
  );
  return success;
};

const sendAIBotCallFeedback = async (payload: SendAIBotCallFeedbackPayload) => {
  const { success } = await fetcher<{ success: boolean }>(
    '/ai-bot/v1/ai-companion/chatroom/call/feedback',
    {
      method: 'POST',
      body: JSON.stringify(payload),
    }
  );
  return success;
};

const generatePhotoCaptions = async ({
  localPhoto,
  photoUrl,
}: {
  localPhoto?: string;
  photoUrl?: string;
}) => {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  let body: any;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  let headers: any;
  if (localPhoto) {
    const formData = new FormData();
    formData.append('image', {
      uri: localPhoto,
      type: 'image/jpeg',
      name: 'image.jpeg',
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } as any);
    body = formData;
    headers = getHeaders({ media: true });
  } else {
    body = {
      photo_url: photoUrl,
    };
    headers = getHeaders({});
  }

  const { data } = await fetcher<GeneratePhotoCaptionsRawResponse>(
    `${BASE_PATH}/profile-assistant/generate/photo-captions`,
    {
      method: 'POST',
      body,
      headers,
    }
  );
  return data.captions;
};

export {
  clearConversation,
  createAIBotChatroom,
  createAIBotV2Chatroom,
  createChatRoom,
  endAIBotCall,
  generatePhotoCaptions,
  getAIBotV2MessageSuggestions,
  getGeneiResponseLanguage,
  getPersonas,
  getPrompts,
  initBotApi,
  regenerateMessage,
  retryMessage,
  sendAIBotCallFeedback,
  sendAIBotV2Message,
  sendAnswerReaction,
  sendFeedback,
  sendGenieMessage,
  sendMessageToBot,
  setGeneiResponseLanguage,
  startAIBotCall,
  genieMessageAction,
};

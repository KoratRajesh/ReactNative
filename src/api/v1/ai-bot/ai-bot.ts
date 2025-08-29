import {
  SendMessageAPIPayload,
  SendMessageAPIRawPayload,
  SendMessageAPIResponse,
  CreateGenieChatRoomParams,
  CreateGenieChatRoomResponse,
  GenieMessageModelRaw,
  RetryMessageParams,
} from '../chat/send/types';
import { fetcher, getHeaders } from '@api/utils';
import {
  getRawContentType,
  getRawMetaType,
  parseContent,
  parseMeta,
} from '../chat/send/utils';

import {
  AIChatroomRawResponse,
  GetUserPromptFeedbackPayload,
  GetUserPromptFeedbackRawResponse,
} from './types';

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
      roast: data.topic_prompts.roast,
      rant: data.topic_prompts.rant,
      cupid: data.topic_prompts.cupid,
      sexualWellness: data.topic_prompts.sexual_wellness,
    },
    questions: {
      roast: data.questions.roast,
      rant: data.questions.rant,
      cupid: data.questions.cupid,
      sexualWellness: data.questions.sexual_wellness,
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

const sendGenieMessage = async (payload:GenieMessageModelRaw) => {
  const {success,data} = await fetcher('/ai-bot/v1/genie/message/send',{
    method:'POST',
    body:JSON.stringify(payload),
  })
  console.log(">>data",data,success)
  return data;
}

const createChatRoom = async({
  matchChatRoomId,
}:CreateGenieChatRoomParams) => {
  const {success,data} = await fetcher<CreateGenieChatRoomResponse>('/ai-bot/v1/genie/chatroom/create',{
    method:'POST',
    body:JSON.stringify({match_chatroom_id:matchChatRoomId}),
  })
  console.log(">>data",data,success)
  return data;
}

const retryMessage = async(payload:RetryMessageParams) => {
  const {success,data} = await fetcher('/ai-bot/v1/genie/message/retry',{
    method:'POST',
    body:JSON.stringify(payload),
  })
  return data;
}

const getGeneiResponseLanguage = async ()=>{
  const {success,data} = await fetcher('/ai-bot/v1/genie/preferences',{
    method:'GET',
  })
  return data;
}
const setGeneiResponseLanguage = async (payload:{languages: string[]})=>{
  const {success,data} = await fetcher('/ai-bot/v1/genie/preferences',{
    method:'POST',
    body:JSON.stringify(payload),
  })
  return data;
}
export {
  sendFeedback,
  sendMessageToBot,
  sendAnswerReaction,
  regenerateMessage,
  getPrompts,
  clearConversation,
  createAIBotChatroom,
  initBotApi,
  sendGenieMessage,
  createChatRoom,
  retryMessage,
  getGeneiResponseLanguage,
  setGeneiResponseLanguage
};

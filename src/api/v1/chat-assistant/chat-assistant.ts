import { fetcher, getHeaders } from '@api/utils';

const BASE_PATH = `/ai-bot/v1/chat-assistant`;

const generatePickupLine = async ({
  chatroomId,
  sessionId,
  otherUserId,
  pickupLineTone,
  isRetry,
  authToken,
  retryCount,
  variant,
}: {
  chatroomId: string;
  sessionId: string;
  otherUserId: string;
  pickupLineTone: string;
  isRetry: boolean;
  authToken: string;
  retryCount: number;
  variant: string;
}) => {
  const response = await fetcher(`${BASE_PATH}/pickup-line/generate`, {
    body: JSON.stringify({
      chatroom_id: chatroomId,
      session_id: sessionId,
      other_user_id: otherUserId,
      tone: pickupLineTone,
      isRetry,
      retry_count: retryCount,
      variant,
    }),
    method: 'POST',
    headers: getHeaders({ authToken }),
  });
  return response;
};

const getChatAssistantFeatureDetails = async ({ authToken }) => {
  const response = await fetcher<{
    data: {
      is_feature_enabled: boolean;
      retry_count: number;
      pickup_line_tones: string[];
    };
  }>(`${BASE_PATH}/init`, {
    method: 'GET',
    headers: getHeaders({ authToken }),
  });
  return {
    isFeatureEnabled: response.data.is_feature_enabled,
    retryCount: response.data.retry_count,
    pickupLineTones: response.data.pickup_line_tones,
  };
};

const sendAssistantQuestion = async ({
  chatroomId,
  sessionId,
  otherUserId,
  authToken,
  content,
  previousMessages,
}: {
  chatroomId: string;
  sessionId: string;
  otherUserId: number;
  content: {
    text: string;
    image?: string;
  };
  authToken: string;
  previousMessages: {
    content: { text: string; image?: string };
    sender: number;
  }[];
}) => {
  const response = await fetcher(`${BASE_PATH}/ask-a-question/generate`, {
    body: JSON.stringify({
      chatroom_id: chatroomId,
      session_id: sessionId,
      other_user_id: otherUserId,
      content,
      previous_messages: previousMessages,
    }),
    method: 'POST',
    headers: getHeaders({ authToken }),
  });
  return response;
};

export {
  generatePickupLine,
  getChatAssistantFeatureDetails,
  sendAssistantQuestion,
};

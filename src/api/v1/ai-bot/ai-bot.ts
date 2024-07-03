import { fetcher, getHeaders } from '@api/utils';
const BASE_PATH = `/v1/ai-bot`;
const sendMessageToBot = () => {};

const sendAnswerReaction = () => {};

const sendFeedback = () => {};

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

const createBotChatroom = async ({
  type,
  authToken,
}: {
  type: string;
  authToken: string;
}) => {
  const response = await fetcher(`${BASE_PATH}/create`, {
    body: JSON.stringify({
      bot_type: type,
    }),
    headers: getHeaders({ authToken }),
  });
  return response;
};

export {
  sendFeedback,
  sendMessageToBot,
  sendAnswerReaction,
  regenerateMessage,
  clearConversation,
  createBotChatroom,
};

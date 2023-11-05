import { fetcher, getHeaders } from '../../../utils';

import type {
  DeleteMessageAPIPayload,
  DeleteMessageAPIRawPayload,
  DeleteMessageAPIResponse,
  DeleteReactionAPIPayload,
  DeleteReactionAPIRawPayload,
  DeleteReactionAPIResponse,
} from './types';

const PATH_PREFIX = '/v1/chat/delete';

const deleteMessage = async ({
  abortSignal,
  authToken,
  chatRoomId,
  messageId,
  checkMessageExists,
}: DeleteMessageAPIPayload) => {
  const payload: DeleteMessageAPIRawPayload = {
    chatroom_id: chatRoomId,
    message_id: messageId,
    check_msg_exists: checkMessageExists,
  };

  const { success } = await fetcher<DeleteMessageAPIResponse>(
    `${PATH_PREFIX}`,
    {
      body: JSON.stringify(payload),
      headers: getHeaders({ authToken }),
      method: 'POST',
      signal: abortSignal,
    }
  );

  if (!success) {
    throw new Error(
      `
      Failed to delete message in chatroom.
      Chatroom ID: ${chatRoomId}
      Message ID: ${messageId}
      `
    );
  }
};

const deleteReaction = async ({
  abortSignal,
  authToken,
  chatRoomId,
  messageId,
  reactionId,
}: DeleteReactionAPIPayload) => {
  const payload: DeleteReactionAPIRawPayload = {
    chatroom_id: chatRoomId,
    message_id: messageId,
    reaction_id: reactionId,
  };

  const { success } = await fetcher<DeleteReactionAPIResponse>(
    `${PATH_PREFIX}/reaction`,
    {
      body: JSON.stringify(payload),
      headers: getHeaders({ authToken }),
      method: 'POST',
      signal: abortSignal,
    }
  );

  if (!success) {
    throw new Error(
      `
      Failed to delete reaction in chatroom.
      Chatroom ID: ${chatRoomId}
      Message ID: ${messageId}
      Reaction ID: ${reactionId}
      `
    );
  }
};

export { deleteMessage, deleteReaction };

import { fetcher, getHeaders } from '@api/utils';

import { UpdateReactionAPIPayload } from './types';

const PREFIX_URL = '/v1/chat/update';

const updateReaction = async ({
  authToken,
  messageId,
  chatroomId,
  reactionId,
  reaction,
}: UpdateReactionAPIPayload) => {
  const response = await fetcher<{ data: { success: boolean } }>(
    `${PREFIX_URL}/reaction`,
    {
      body: JSON.stringify({
        message_id: messageId,
        chatroom_id: chatroomId,
        reaction_id: reactionId,
        reaction,
      }),
      headers: getHeaders({ authToken }),
      method: 'POST',
    }
  );

  return response.data;
};
export { updateReaction };

import { BasePayload } from '@api/misc/app/types';
import { fetcher, getHeaders } from '@api/utils';

const PATH_PREFIX = '/v1/chat/view-once';

interface OpenViewOncePayload extends BasePayload {
  chatroomId: string;
  messageId: string;
}

const openViewOnce = async ({
  authToken,
  chatroomId,
  messageId,
}: OpenViewOncePayload) => {
  const { success } = await fetcher<{ success: boolean }>(
    `${PATH_PREFIX}/open`,
    {
      method: 'POST',
      headers: getHeaders({ authToken }),
      body: JSON.stringify({
        chatroom_id: chatroomId,
        message_id: messageId,
      }),
    }
  );

  return success;
};

export { openViewOnce };

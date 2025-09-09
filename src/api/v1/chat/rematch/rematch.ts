import { fetcher, getHeaders } from '../../../utils';
import type { RematchAPIPayload, RematchAPIResponse } from './types';

const PATH_PREFIX = '/v1/chat/rematch';
const rematch = async ({
  abortSignal,
  authToken,
  chatRoomId,
}: RematchAPIPayload) => {
  const payload = {
    chatroom_id: chatRoomId,
  };
  const { data } = await fetcher<RematchAPIResponse>(`${PATH_PREFIX}`, {
    body: JSON.stringify(payload),
    headers: getHeaders({ authToken }),
    method: 'POST',
    signal: abortSignal,
  });

  return data;
};

export { rematch };

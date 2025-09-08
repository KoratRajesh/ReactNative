import { fetcher, getHeaders } from '../../../utils';
import type { RematchAPIPayload, RematchAPIResponse } from './types';

const PATH_PREFIX = '/v1/chat/rematch/activate';
const rematch = async ({
  abortSignal,
  authToken,
  chatRoomId,
}: RematchAPIPayload) => {
  const { data } = await fetcher<RematchAPIResponse>(
    `${PATH_PREFIX}/${chatRoomId}`,
    {
      headers: getHeaders({ authToken }),
      method: 'POST',
      signal: abortSignal,
    }
  );

  return data;
};

export { rematch };

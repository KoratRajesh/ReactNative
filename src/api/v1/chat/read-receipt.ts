import { fetcher, getHeaders } from '@api/utils';

const activateReadReceipt = async ({ chatroomId, authToken }) => {
  const PATH_PREFIX = `/v1/chat/read-receipt`;
  const response = await fetcher(`${PATH_PREFIX}/activate/${chatroomId}`, {
    headers: getHeaders({ authToken }),
    method: 'POST',
  });
  return response;
};

export { activateReadReceipt };

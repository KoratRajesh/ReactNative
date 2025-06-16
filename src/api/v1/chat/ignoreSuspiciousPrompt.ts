import { fetcher, getHeaders } from '@api/utils';

const ignoreSuspiciousPrompt = async ({ chatroomId, authToken }) => {
  const PATH_PREFIX = `/v1/chat/ignore-suspicious-activity-prompt/${chatroomId}`;

  const success = await fetcher(`${PATH_PREFIX}`, {
    method: 'POST',
    headers: getHeaders({ authToken }),
  });

  return success;
};

export default ignoreSuspiciousPrompt;

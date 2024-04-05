import { fetcher, getHeaders } from '@api/utils';

const PATH_PREFIX = '/v1/chat/we-met-state';

const sendWeMetState = async ({
  action,
  wouldLikeToSeeAgain,
  chatroomId,
  authToken,
  source,
}: {
  action?: string;
  wouldLikeToSeeAgain?: string;
  chatroomId: string;
  authToken: string;
  source: 'IN_CR' | 'NOT_IN_CR';
}) => {
  const response = await fetcher(`${PATH_PREFIX}/${chatroomId}`, {
    body: JSON.stringify({
      action,
      would_like_to_see_again: wouldLikeToSeeAgain,
      source,
    }),
    headers: getHeaders({ authToken }),
    method: 'POST',
  });
  return response;
};

export { sendWeMetState };

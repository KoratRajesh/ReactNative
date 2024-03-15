import { fetcher, getHeaders } from '@api/utils';

const PATH_PREFIX = '/v2/users/session';

const startSession = async ({ authToken }: { authToken: string }) => {
  const response = await fetcher(`${PATH_PREFIX}/start`, {
    method: 'POST',
    headers: getHeaders({ authToken }),
  });
  return response;
};

export { startSession };

import { fetcher, getHeaders } from '@api/utils';

const PATH_PREFIX = '/v2/users/reset';

const resetAccount = async ({ authToken }) => {
  const { success } = await fetcher<{ success: boolean }>(`${PATH_PREFIX}/me`, {
    method: 'POST',
    headers: getHeaders({ authToken }),
  });
  return success;
};

export { resetAccount };

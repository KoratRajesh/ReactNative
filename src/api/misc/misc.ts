import { fetcher, getHeaders } from '@api/utils';

const getErrorCode = async ({ authToken }: { authToken: string }) => {
  console.log('error code');
  const response = await fetcher<{ data: { success: boolean } }>(
    `/test/error-codes`,
    {
      method: 'GET',
      headers: getHeaders({ authToken }),
    }
  );
  return response;
};

const getNetworkErrorMapping = async () => {
  const response = await fetcher<{ data: { [key: number]: string } }>(
    '/status-code/actions',
    {
      method: 'GET',
    }
  );
  console.log(response.data);
  return response.data;
};
export { getErrorCode, getNetworkErrorMapping };

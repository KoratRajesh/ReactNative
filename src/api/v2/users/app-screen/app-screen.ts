import { AppScreenFlowResponse } from './types';
import { fetcher } from '@api/utils';

const PATH_PREFIX = '/v2/users/app-screen';

const getAppScreenFlow = async () => {
  const response = await fetcher<AppScreenFlowResponse>(
    `${PATH_PREFIX}/flow-map`,
    {
      method: 'GET',
    }
  );
  return response.data;
};

export { getAppScreenFlow };

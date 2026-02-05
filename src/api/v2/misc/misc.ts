import { AppScreenFlowResponse } from './types';
import { fetcher } from '@api/utils';

const getAppScreenFlow = async () => {
  const response = await fetcher<AppScreenFlowResponse>(
    `/v2/users/app-screen/flow-map`,
    {
      method: 'GET',
    }
  );
  return response.data;
};

export { getAppScreenFlow };

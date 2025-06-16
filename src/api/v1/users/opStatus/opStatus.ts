import { fetcher, getHeaders } from '../../../utils';

import type { AppAvailabilityResponse } from './types';

const PATH_PREFIX = '/v2/users/op-status';

const getAppAvailabilityStatus = async ({ abortSignal, authToken }) => {
  const { data } = await fetcher<AppAvailabilityResponse>(`${PATH_PREFIX}`, {
    headers: getHeaders({ authToken }),
    signal: abortSignal,
  });

  return { isLaunched: data.is_launched };
};

export { getAppAvailabilityStatus };

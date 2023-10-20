import { fetcher, getHeaders } from '../../../utils';

import type { ForceUpdateResponse } from './types';

const PATH_PREFIX = '/v2/users/force-update';

const getForceUpdateVersion = async ({ abortSignal, authToken }) => {
  const { data } = await fetcher<ForceUpdateResponse>(`${PATH_PREFIX}`, {
    headers: getHeaders({ authToken }),
    signal: abortSignal,
  });

  return {
    version: data.version,
    header: data.header,
    more_text: data.more_text,
  };
};

export { getForceUpdateVersion };

import { transformData } from './utils';
import { fetcher, getHeaders } from '../../utils';

import type {
  GetInitPayload,
  InitResponse,
  PostInitResponse,
  UpdateInitPayload,
} from './types';

const PATH_PREFIX = '/app';

const getInitData = async ({ authToken }: GetInitPayload) => {
  const { data } = await fetcher<InitResponse>(`${PATH_PREFIX}/config`, {
    headers: getHeaders({ authToken }),
  });

  return transformData(data);
};

const updateInitData = async ({
  authToken,
  payload,
  updated_data,
}: UpdateInitPayload) => {
  const data = await fetcher<PostInitResponse>(`${PATH_PREFIX}/config`, {
    method: 'POST',
    headers: getHeaders({ authToken }),
    body: JSON.stringify({ user_app_config: payload, updated_data }),
  });
  return data;
};

export { getInitData, updateInitData };

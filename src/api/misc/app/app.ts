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
  console.log(data);
  return transformData(data);
};

const updateInitData = async ({ authToken, payload }: UpdateInitPayload) => {
  console.log('POST', payload);
  const data = await fetcher<PostInitResponse>(`${PATH_PREFIX}/config`, {
    method: 'POST',
    headers: getHeaders({ authToken }),
    body: JSON.stringify({ user_app_config: payload }),
  });
  return data;
};

export { getInitData, updateInitData };

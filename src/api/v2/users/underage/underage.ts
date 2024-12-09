import { fetcher, getHeaders } from '../../../utils';
import { SaveUnderageEmailParams, SaveUnderageEmailResponse } from './types';

const PATH_PREFIX = '/v2/users/underage';
export const saveUnderageEmailPostLogin = async (
  params: SaveUnderageEmailParams
) => {
  await fetcher<SaveUnderageEmailResponse>(
    `${PATH_PREFIX}/email`,
    {
      method: 'POST',
      headers: getHeaders({ authToken: params.authToken }),
      body: JSON.stringify({ email: params.email }),
    },
    'https://vhagar.schmooze.tech'
  );
  return;
};

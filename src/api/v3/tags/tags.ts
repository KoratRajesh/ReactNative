import { BasePayload } from '@api/misc/app/types';
import { fetcher, getHeaders } from '../../utils';
import { SeedsAPIRawResponseV2Raw } from './types';
import { transformTagsSeedsData } from './utils';

const PATH_PREFIX = '/v3/tags';

/**
 * @description
 * Used to obtain meme seeds for the user (both selected and unselected).
 *
 * @endpoint `/v3/tags/seeds`
 */
export const getMemeSeedCollectionV2 = async ({ authToken }: BasePayload) => {
  const data = await fetcher<SeedsAPIRawResponseV2Raw>(`${PATH_PREFIX}/seeds`, {
    headers: getHeaders({ authToken }),
  });
  return transformTagsSeedsData(data);
};

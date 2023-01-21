import { fetcher, getHeaders } from '../../utils';

import { SeedsAPIPayload, SeedsAPIRawResponse } from './types';

const PATH_PREFIX = '/v1/tags';

/**
 * @description
 * Used to obtain meme seeds for the user (both selected and unselected).
 *
 * @endpoint `/v1/tags/seeds`
 */
export const getMemeSeedCollection = async ({
  abortSignal,
  authToken,
}: SeedsAPIPayload) => {
  const { data } = await fetcher<SeedsAPIRawResponse>(`${PATH_PREFIX}/seeds`, {
    headers: getHeaders({ authToken }),
    signal: abortSignal,
  });

  const parsedData = data.map((seedCollection) => {
    const seedList = seedCollection.seeds.map((item) => {
      return {
        id: item.id,
        name: item.name,
        isFollowed: item.is_followed,
      };
    });

    return {
      seedList,
      title: seedCollection.header,
    };
  });

  return parsedData;
};

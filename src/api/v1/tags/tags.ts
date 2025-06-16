import { fetcher, getHeaders } from '../../utils';
import { BaseSuccessResponse } from '../products/types';
import { UpdateMemeSeedPayload } from './types';

const PATH_PREFIX = '/v1/tags';

/**
 * @description
 * Used to obtain meme seeds for the user (both selected and unselected).
 *
 * @endpoint `/v1/tags/seeds`
 */

export const updateMemeSeedCollectionV2 = async ({
  authToken,
  meme_vibe_seeds,
  filter_seeds,
  language_seeds,
}: UpdateMemeSeedPayload) => {
  const data = await fetcher<BaseSuccessResponse>(`${PATH_PREFIX}/seeds`, {
    method: 'POST',
    headers: getHeaders({ authToken }),
    body: JSON.stringify({ meme_vibe_seeds, filter_seeds, language_seeds }),
  });
  return {
    success: data.success,
  };
};

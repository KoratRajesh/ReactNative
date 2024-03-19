import { fetcher, getHeaders } from '../../utils';

import type { SeedRaw, SeedsAPIPayload, SeedsAPIRawResponse } from './types';
import type { MemeSeed } from '@types';

const PATH_PREFIX = '/v2/tags';

/**
 * @description
 * Used to obtain meme seeds for the user (both selected and unselected).
 *
 * @endpoint `/v2/tags/seeds`
 */
export const getMemeSeedCollection = async ({
  abortSignal,
  authToken,
}: SeedsAPIPayload) => {
  const { data } = await fetcher<SeedsAPIRawResponse>(`${PATH_PREFIX}/seeds`, {
    headers: getHeaders({ authToken }),
    signal: abortSignal,
  });

  const parseSeedList = (list: SeedRaw[]) => {
    return list.map((item) => {
      return {
        id: item.tag_id,
        isFollowed: item.is_followed,
        name: item.tag_title,
        description: item.tag_subtitle,
        imageUrl: item.image_url,
        serverName: item.tag_name,
        isNew: item.is_new ?? false,
      } satisfies MemeSeed;
    });
  };

  return {
    categorySeeds: parseSeedList(data.meme_category),
    languageSeeds: parseSeedList(data.meme_language),
    vibeSeeds: parseSeedList(data.meme_vibe),
    interestSeeds: parseSeedList(data.meme_interest),
  };
};

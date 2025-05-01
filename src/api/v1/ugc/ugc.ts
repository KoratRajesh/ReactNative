import * as ApiTypes from './types';
import { fetcher, getHeaders } from '../../utils';
import { transformUgcLeaderboard } from './utils';

const PATH_PREFIX = '/ugc-svc/v1/leaderboard';

export const fetchUgcFcLeaderboardData = async ({
  authToken,
}: ApiTypes.GetUgcFcLeaderboardAPIPayload) => {
  const { data } = await fetcher<ApiTypes.GetUgcFcLeaderboardAPIResponse>(
    `${PATH_PREFIX}/fc`,
    {
      headers: getHeaders({ authToken }),
    }
  );
  return { data: transformUgcLeaderboard(data) };
};

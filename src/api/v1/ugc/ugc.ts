import * as ApiTypes from './types';
import { fetcher, getHeaders } from '../../utils';
import { transformUgcLeaderboard } from './utils';

const PATH_PREFIX = '/ugc-svc/v1/leaderboard';

const fetchUgcFcLeaderboardData = async ({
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

const shareVictoryExternal = async ({ leaderboardId, platformId }) => {
  const result = await fetcher(
    `${PATH_PREFIX}/me/${leaderboardId}/share/external`,
    {
      body: JSON.stringify({
        platform_id: platformId,
      }),
      method: 'POST',
    }
  );
  return result;
};

const shareVictoryInternal = async ({
  leaderboardId,
  imageBase64,
  chatroomIds,
}) => {
  const result = await fetcher(
    `${PATH_PREFIX}/me/${leaderboardId}/share/internal`,
    {
      body: JSON.stringify({
        chatroom_ids: chatroomIds,
        b64_image: imageBase64,
      }),
      method: 'POST',
    }
  );
  return result;
};

const victoryCardDownload = async ({ leaderboardId }) => {
  const result = await fetcher(
    `${PATH_PREFIX}/me/${leaderboardId}/share/download`,
    {
      body: JSON.stringify({}),
      method: 'POST',
    }
  );
  return result;
};

const victoryCardScreenshot = async ({ leaderboardId }) => {
  const result = await fetcher(
    `${PATH_PREFIX}/me/${leaderboardId}/share/screenshot`,
    {
      body: JSON.stringify({}),
      method: 'POST',
    }
  );
  return result;
};

export {
  fetchUgcFcLeaderboardData,
  shareVictoryExternal,
  shareVictoryInternal,
  victoryCardDownload,
  victoryCardScreenshot,
};

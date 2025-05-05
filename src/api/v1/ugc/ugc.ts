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

const shareVictoryExternal = async ({ platformId }) => {
  const result = await fetcher(`${PATH_PREFIX}/share/external`, {
    body: JSON.stringify({
      platform_id: platformId,
    }),
    method: 'POST',
  });
  return result;
};

const shareVictoryInternal = async ({ chatroomIds }) => {
  const result = await fetcher(`${PATH_PREFIX}/share/internal`, {
    body: JSON.stringify({
      chatroom_ids: chatroomIds,
    }),
    method: 'POST',
  });
  return result;
};

const victoryCardDownload = async () => {
  const result = await fetcher(`${PATH_PREFIX}/share/download`, {
    body: JSON.stringify({}),
    method: 'POST',
  });
  return result;
};

const victoryCardScreenshot = async () => {
  const result = await fetcher(`${PATH_PREFIX}/share/screenshot`, {
    body: JSON.stringify({}),
    method: 'POST',
  });
  return result;
};

export {
  fetchUgcFcLeaderboardData,
  shareVictoryExternal,
  shareVictoryInternal,
  victoryCardDownload,
  victoryCardScreenshot,
};

import { fetcher, getHeaders } from '@api/utils';

const PATH_PREFIX = '/v2/users/session';

const startSession = async ({ authToken }: { authToken: string }) => {
  const response = await fetcher(`${PATH_PREFIX}/start`, {
    method: 'POST',
    headers: getHeaders({ authToken }),
  });
  return response;
};

const sendSessionDetailMap = async ({
  authToken,
  sessionId,
  timeSplitMap,
  totalTime,
  latestScreen,
}) => {
  const response = await fetcher(`${PATH_PREFIX}/tracking-info`, {
    method: 'POST',
    headers: getHeaders({ authToken }),
    body: JSON.stringify({
      session_id: sessionId,
      time_split_map: timeSplitMap,
      total_time: totalTime,
      latest_screen: latestScreen,
    }),
  });
  return response;
};

export { startSession, sendSessionDetailMap };

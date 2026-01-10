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
  sessionStartTime,
  sessionEndTime,
  retryAttempt,
}) => {
  const response = await fetcher(`${PATH_PREFIX}/tracking-info`, {
    method: 'POST',
    headers: getHeaders({ authToken }),
    body: JSON.stringify({
      session_id: sessionId,
      time_split_map: timeSplitMap,
      total_time: totalTime,
      latest_screen: latestScreen,
      session_start_time: sessionStartTime,
      session_end_time: sessionEndTime,
      retry_attempt: retryAttempt ?? 0,
    }),
  });
  return response;
};

export { startSession, sendSessionDetailMap };

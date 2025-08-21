import {
  GetComplimentForMatchRawResponse,
  GetComplimentForMatchV2RawResponse,
} from './types';

import { fetcher } from '@api/utils';

const BASE_PATH = `/ai-bot/v2/match-assistant`;

const getComplimentForMatch = async ({
  otherUserId,
}: {
  otherUserId: number;
}) => {
  const { data } = await fetcher<GetComplimentForMatchRawResponse>(
    `${BASE_PATH}/compliment/generate`,
    {
      method: 'POST',

      body: JSON.stringify({ other_user_id: otherUserId }),
    }
  );

  return data;
};

const getComplimentForMatchV2 = async ({
  otherUserId,
}: {
  otherUserId: number;
}) => {
  const { data } = await fetcher<GetComplimentForMatchV2RawResponse>(
    `${BASE_PATH}/compliment/generate`,
    {
      method: 'POST',

      body: JSON.stringify({ other_user_id: otherUserId }),
    }
  );

  return data;
};

export { getComplimentForMatch, getComplimentForMatchV2 };

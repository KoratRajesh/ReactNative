import { GetComplimentForMatchRawResponse } from './types';
import { fetcher } from '@api/utils';

const BASE_PATH = `/ai-bot/v1/match-assistant`;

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
  console.log(typeof data);
  return data;
};

export { getComplimentForMatch };

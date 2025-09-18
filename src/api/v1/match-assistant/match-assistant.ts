import { AiComplimentForMatchV3Raw } from './types';
import { fetcher } from '@api/utils';

const BASE_PATH = `/ai-bot/v3/match-assistant`;
const getComplimentForMatchV3 = async ({
  otherUserId,
}: {
  otherUserId: number;
}) => {
  const { data } = await fetcher<AiComplimentForMatchV3Raw>(
    `${BASE_PATH}/compliment/generate`,
    {
      method: 'POST',

      body: JSON.stringify({ other_user_id: otherUserId }),
    }
  );

  return data;
};

export { getComplimentForMatchV3 };

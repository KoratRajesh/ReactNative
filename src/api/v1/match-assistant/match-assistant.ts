import {
  AiComplimentForMatchV2Raw,
  AiComplimentForMatchV3Raw,
  AiComplimentMeta,
  SectionType,
} from './types';

import { fetcher } from '@api/utils';

const BASE_PATH = `/ai-bot/v3/match-assistant`;
const getComplimentForMatchV3 = async ({
  otherUserId,
  section,
  meta,
}: {
  otherUserId: number;
  section?: SectionType;
  meta?: AiComplimentMeta;
}) => {
  const request = { section, meta };
  const { data } = await fetcher<AiComplimentForMatchV3Raw>(
    `${BASE_PATH}/compliment/generate`,
    {
      method: 'POST',
      body: JSON.stringify({
        other_user_id: otherUserId,
        ...(section && meta && request),
      }),
    }
  );

  return data;
};

const getComplimentForMatchV2 = async ({
  otherUserId,
}: {
  otherUserId: number;
}) => {
  const { data } = await fetcher<AiComplimentForMatchV2Raw>(
    `/ai-bot/v2/match-assistant/compliment/generate`,
    {
      method: 'POST',

      body: JSON.stringify({ other_user_id: otherUserId }),
    }
  );

  return data;
};

export { getComplimentForMatchV3, getComplimentForMatchV2 };

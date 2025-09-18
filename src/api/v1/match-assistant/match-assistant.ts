import { AiComplimentForMatchV3Raw, SectionType } from './types';
import { fetcher } from '@api/utils';

const BASE_PATH = `/ai-bot/v3/match-assistant`;
const getComplimentForMatchV3 = async ({
  otherUserId,
  section,
  meta,
}: {
  otherUserId: number;
  section?: SectionType;
  meta?: {
    id: number;
    url?: string;
    prompt?: string;
    response?: string;
    insight_text?: string;
  };
}) => {
  const request = { section, meta };
  const { data } = await fetcher<AiComplimentForMatchV3Raw>(
    `${BASE_PATH}/compliment/generate`,
    {
      method: 'POST',
      body: JSON.stringify({
        other_user_id: otherUserId,
        ...(section && request),
      }),
    }
  );

  return data;
};

export { getComplimentForMatchV3 };

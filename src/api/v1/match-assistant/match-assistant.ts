import {
  AiComplimentForMatchV2Raw,
  AiComplimentForMatchV3Raw,
  AiComplimentMeta,
  SectionType,
} from './types';

import { MetaInfoStorageKeys } from '@storage/keys';
import { fetcher } from '@api/utils';
import { primitiveStorage } from '@storage';
import { ulid } from 'ulid';

const BASE_PATH = `/ai-bot/v4/match-assistant`;
const getComplimentForMatchV3 = async ({
  otherUserId,
  section,
  meta,
  forPoke,
}: {
  otherUserId: number;
  section?: SectionType;
  meta?: AiComplimentMeta;
  forPoke?: boolean;
}) => {
  let sessionId = primitiveStorage.getString(
    MetaInfoStorageKeys.MatchSessionId
  );
  console.log('session Id from storage', sessionId);
  if (!sessionId) {
    // primitiveStorage.set(
    //   MetaInfoStorageKeys.MatchSessionId,
    //   ulid(Date.now()).toString()
    // );
    console.log('sessionId not found, generating new one');
    sessionId = ulid(Date.now()).toString();
  }
  const { data } = await fetcher<AiComplimentForMatchV3Raw>(
    `${BASE_PATH}/compliment/generate`,
    {
      method: 'POST',
      body: JSON.stringify({
        other_user_id: otherUserId,
        meta: meta,
        for_poke: forPoke,
        session_id: sessionId,
        section: section === 'BIO' ? 'PROMPTS' : section,
      }),
    }
  );

  if (section === 'BIO' && data.PROMPTS) {
    return {
      [section]: data.PROMPTS,
    };
  }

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

const aiComplimentAction = async ({
  action,
  suggestionId,
  otherUserId,
  sent_similarity_score,
}: {
  action:
    | 'NOT_SENT'
    | 'SENT_WITH_EDIT'
    | 'SENT_WITHOUT_EDIT'
    | 'CLEARED_TEXT'
    | 'VIEWED_SUGGESTION';
  suggestionId: string;
  otherUserId: number;
  sent_similarity_score: number | null;
}) => {
  const { success } = await fetcher<{ success: boolean }>(
    `${BASE_PATH}/compliment/action`,
    {
      method: 'POST',
      body: JSON.stringify({
        action_type: action,
        suggestion_id: suggestionId,
        other_user_id: otherUserId,
        similarity_score: sent_similarity_score,
      }),
    }
  );
  return success;
};

export { getComplimentForMatchV3, getComplimentForMatchV2, aiComplimentAction };

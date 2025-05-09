import type {
  BaseAPIResponse,
  GetMatchEquationAPIPayload,
  GetMatchEquationAPIResponse,
  GetShowFeedbackAPIResponseRaw,
  GetShowFeedbackPayload,
  GetSingleSchmoozedYouMatchAPIPayload,
  GetSingleSchmoozedYouMatchAPIResponse,
  GetSyFiltersAPIResponseRaw,
  InviteCrushAPIResponse,
  InvitedCrushAPIRawResponse,
  MatchFeedbackPayload,
  ReactToMatchAPIPayload,
  ReactToMatchAPIRawPayload,
  ReactToMatchAPIResponse,
  UpdateSyFiltersPayload,
} from './types';
import {
  crushDataTransformer,
  transformMatchReactionData,
  transformShowMatchFeedback,
  transformSyFilters,
} from './utils';
import { fetcher, getHeaders } from '../../utils';

import { transformAvailableItemsData } from '../products/utils';
import { transformSingleMatch } from '@api/v3/matches/utils';

const PATH_PREFIX = '/v1/matches';

const getMatchEquation = async ({
  authToken,
  abortSignal,
}: GetMatchEquationAPIPayload) => {
  const { success, data } = await fetcher<GetMatchEquationAPIResponse>(
    `${PATH_PREFIX}/match_equation`,
    {
      headers: getHeaders({ authToken }),
      signal: abortSignal,
    }
  );

  if (!success) {
    throw new Error('Failed to get match equation');
  }
  return { equation: data.match_equation };
};

const getSingleSchmoozedYouMatch = async ({
  authToken,
  otherUserId,
}: GetSingleSchmoozedYouMatchAPIPayload) => {
  const { data } = await fetcher<GetSingleSchmoozedYouMatchAPIResponse>(
    `${PATH_PREFIX}/schmoozed-you/details/${otherUserId}`,
    {
      headers: getHeaders({ authToken }),
    }
  );
  return transformSingleMatch(data);
};

const reactToMatch = async ({
  authToken,
  matchId,
  payload,
}: ReactToMatchAPIPayload) => {
  const apiPayload: ReactToMatchAPIRawPayload =
    transformMatchReactionData(payload);
  const { success, data } = await fetcher<ReactToMatchAPIResponse>(
    `${PATH_PREFIX}/${matchId}/action`,
    {
      body: JSON.stringify(apiPayload),
      headers: getHeaders({ authToken }),
      method: 'POST',
    }
  );

  if (!success) {
    throw new Error('Failed to react to message');
  }

  return transformAvailableItemsData(data.purchased_item_details);
};

const getInvitedCrushes = async ({ authToken, offset, limit }) => {
  const { data } = await fetcher<InvitedCrushAPIRawResponse>(
    `${PATH_PREFIX}/invite-your-crush?offset=${offset}&limit=${limit}`,
    {
      headers: getHeaders({ authToken }),
    }
  );
  return crushDataTransformer(data);
};

const inviteCrush = async ({
  authToken,
  name,
  providerMeta,
  inviteLink,
  inviteMessage,
}: {
  authToken: string;
  name: string;
  providerMeta: string;
  inviteLink: string;
  inviteMessage?: string;
}) => {
  const { data } = await fetcher<InviteCrushAPIResponse>(
    `${PATH_PREFIX}/invite-your-crush`,
    {
      headers: getHeaders({ authToken }),
      body: JSON.stringify({
        name: name,
        provider_meta: providerMeta,
        invite_link: inviteLink,
        invite_message: inviteMessage,
      }),
      method: 'POST',
    }
  );
  return data;
};

const getSyFilters = async ({ authToken }: { authToken: string }) => {
  const response = await fetcher<GetSyFiltersAPIResponseRaw>(
    `${PATH_PREFIX}/schmoozed-you/filters`,
    {
      headers: getHeaders({ authToken }),
    }
  );
  return transformSyFilters(response);
};

const updateSyFilters = async ({
  authToken,
  payload,
}: UpdateSyFiltersPayload) => {
  return await fetcher<BaseAPIResponse>(
    `${PATH_PREFIX}/schmoozed-you/filters`,
    {
      headers: getHeaders({ authToken }),
      body: JSON.stringify(payload),
      method: 'POST',
    }
  );
};

const getShouldShowMatchFeedback = async ({
  authToken,
  otherUserId,
}: GetShowFeedbackPayload) => {
  const response = await fetcher<GetShowFeedbackAPIResponseRaw>(
    `${PATH_PREFIX}/should-show-feedback/${otherUserId}`,
    {
      headers: getHeaders({ authToken }),
    }
  );
  return transformShowMatchFeedback(response);
};

const sendMatchFeedback = async ({
  authToken,
  payload,
  otherUserId,
}: MatchFeedbackPayload) => {
  // const cleanedPayload = cleanPayload(payload);
  return await fetcher<BaseAPIResponse>(
    `${PATH_PREFIX}/feedback/${otherUserId}`,
    {
      headers: getHeaders({ authToken }),
      body: JSON.stringify(payload),
      method: 'POST',
    }
  );
};

export {
  getMatchEquation,
  reactToMatch,
  getInvitedCrushes,
  inviteCrush,
  getSingleSchmoozedYouMatch,
  getSyFilters,
  updateSyFilters,
  getShouldShowMatchFeedback,
  sendMatchFeedback,
};

// export const cleanPayload = (
//   payload: OtherUserFeedbackPayload
// ): Partial<OtherUserFeedbackPayload> => {
//   return Object.entries(payload).reduce((acc, [key, value]) => {
//     const isEmptyArray = Array.isArray(value) && value.length === 0;
//     const isEmptyString = typeof value === 'string' && value.trim() === '';

//     if (
//       value !== null &&
//       value !== undefined &&
//       !isEmptyArray &&
//       !isEmptyString
//     ) {
//       acc[key as keyof OtherUserFeedbackPayload] = value;
//     }

//     return acc;
//   }, {} as Partial<OtherUserFeedbackPayload>);
// };

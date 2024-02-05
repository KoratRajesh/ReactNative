import { fetcher, getHeaders } from '../../utils';
import { transformAvailableItemsData } from '../products/utils';

import type {
  GetMatchEquationAPIPayload,
  GetMatchEquationAPIResponse,
  InvitedCrushAPIResponse,
  ReactToMatchAPIPayload,
  ReactToMatchAPIRawPayload,
  ReactToMatchAPIResponse,
} from './types';
import { transformMatchReactionData } from './utils';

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

const reactToMatch = async ({
  authToken,
  abortSignal,
  matchId,
  status,
  userActions,
  screenType,
}: ReactToMatchAPIPayload) => {
  const payload: ReactToMatchAPIRawPayload = transformMatchReactionData({
    status: status,
    userActions: userActions,
    screenType: screenType,
  });
  const { success, data } = await fetcher<ReactToMatchAPIResponse>(
    `${PATH_PREFIX}/${matchId}/action`,
    {
      body: JSON.stringify(payload),
      headers: getHeaders({ authToken }),
      method: 'POST',
      signal: abortSignal,
    }
  );

  if (!success) {
    throw new Error('Failed to react to message');
  }

  return transformAvailableItemsData(data.purchased_item_details);
};

const getInvitedCrushes = async ({ authToken, offset, limit }) => {
  const { candidateDetails, totalCount } =
    await fetcher<InvitedCrushAPIResponse>(
      `${PATH_PREFIX}/invite-your-crush?offset=${offset}&limit=${limit}`,
      {
        headers: getHeaders({ authToken }),
      }
    );
  return { list: candidateDetails, totalCount };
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
  const data = await fetcher(`${PATH_PREFIX}/invite-your-crush`, {
    headers: getHeaders({ authToken }),
    body: JSON.stringify({
      name: name,
      provider_meta: providerMeta,
      invite_link: inviteLink,
      invite_message: inviteMessage,
    }),
    method: 'POST',
  });
  return data;
};

export { getMatchEquation, reactToMatch, getInvitedCrushes, inviteCrush };

import { fetcher, getHeaders } from '../../../utils';
import { InterestResponse } from './types';

const PATH_PREFIX = '/v2/users/launch-party';

const registerLaunchPartyInterest = async ({
  hasInvitedFriends,
  authToken,
  abortSignal,
}: {
  hasInvitedFriends: boolean;
  authToken: string;
  abortSignal?: AbortSignal;
}) => {
  const { success } = await fetcher<InterestResponse>(
    `${PATH_PREFIX}/interests`,
    {
      headers: getHeaders({ authToken }),
      signal: abortSignal,
      method: 'POST',
      body: JSON.stringify({ has_invited_friends: hasInvitedFriends }),
    }
  );

  return { success };
};

const registerCityInterest = async ({
  hasInvitedFriends,
  authToken,
  abortSignal,
}: {
  hasInvitedFriends: boolean;
  authToken: string;
  abortSignal?: AbortSignal;
}) => {
  const { success } = await fetcher<InterestResponse>(
    `/v2/users/open-city/interests`,
    {
      headers: getHeaders({ authToken }),
      signal: abortSignal,
      method: 'POST',
      body: JSON.stringify({ has_invited_friends: hasInvitedFriends }),
    }
  );

  return { success };
};

export { registerLaunchPartyInterest, registerCityInterest };

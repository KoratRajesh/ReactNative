import { fetcher, getHeaders } from '../../../utils';
import { convertProfileDataToPayload, convertResToProfileData } from './utils';
import { mapValueToReviewState } from '@utils';

import {
  GetUserProfileAPI,
  SaveUserProfileAPI,
  SaveUserProfileAPIResponse,
  UserProfileRawData,
} from './types';

const PATH_PREFIX = '/v2/users/profiles';

const getUserProfile: GetUserProfileAPI = async ({
  abortSignal,
  authToken,
}) => {
  const { data } = await fetcher<{ data: UserProfileRawData }>(
    `${PATH_PREFIX}/me`,
    {
      headers: getHeaders({ authToken }),
      signal: abortSignal,
    }
  );

  return convertResToProfileData(data);
};

const saveUserProfile: SaveUserProfileAPI = async ({
  abortSignal,
  authToken,
  userData,
}) => {
  const payload = convertProfileDataToPayload(userData);

  const data = await fetcher<SaveUserProfileAPIResponse>(`${PATH_PREFIX}/me`, {
    method: 'POST',
    headers: getHeaders({ authToken }),
    body: JSON.stringify(payload),
    signal: abortSignal,
  });

  return {
    isOnboardingComplete: data.is_new_profile_complete,
    reviewState: mapValueToReviewState(data.review_state),
  };
};

export { getUserProfile, saveUserProfile };

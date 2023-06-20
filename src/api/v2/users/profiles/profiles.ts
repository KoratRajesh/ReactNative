import { fetcher, getHeaders } from '../../../utils';
import {
  convertProfileDataToPayload,
  convertResToMatchProfileData,
  convertResToProfileData,
} from './utils';
import { mapValueToReviewState } from '@utils';

import {
  GetOtherUserProfileAPI,
  GetUserProfileAPI,
  OtherUserProfileRawData,
  SaveUserProfileAPI,
  SaveUserProfileAPIResponse,
  UserProfileRawData,
} from './types';

const PATH_PREFIX = '/v2/users/profiles';

const getUserProfile: GetUserProfileAPI = async ({
  abortSignal,
  authToken,
}) => {
  try {
    const { data } = await fetcher<{ data: UserProfileRawData }>(
      `${PATH_PREFIX}/me`,
      {
        headers: getHeaders({ authToken }),
        signal: abortSignal,
      }
    );

    return convertResToProfileData(data);
  } catch (error) {
    console.log('error', error);
    return null;
  }
};

const getOtherUserProfile: GetOtherUserProfileAPI = async ({
  abortSignal,
  authToken,
  userId,
}) => {
  const { data } = await fetcher<{ data: OtherUserProfileRawData }>(
    `${PATH_PREFIX}/${userId}`,
    {
      headers: getHeaders({ authToken }),
      signal: abortSignal,
    }
  );

  return convertResToMatchProfileData(data);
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
    reviewState: mapValueToReviewState(data.review_state),
  };
};

export { getOtherUserProfile, getUserProfile, saveUserProfile };

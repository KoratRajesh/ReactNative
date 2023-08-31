import { fetcher, getHeaders } from '../../../utils';
import {
  convertProfileDataToPayload,
  convertResToProfileData,
  userRegionTransformer,
} from './utils';
import { mapValueToReviewState } from '@utils';

import {
  GetOtherUserProfileAPI,
  GetUserProfileAPI,
  SaveUserProfileAPI,
  SaveUserProfileAPIResponse,
  UserProfileRawData,
} from './types';
import { OtherProfileRaw } from '@types';
import transformOtherProfile from './utils/otherProfileTransformer';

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

const getOtherUserProfile: GetOtherUserProfileAPI = async ({
  abortSignal,
  authToken,
  userId,
}) => {
  const { data } = await fetcher<{ data: OtherProfileRaw }>(
    `${PATH_PREFIX}/${userId}`,
    {
      headers: getHeaders({ authToken }),
      signal: abortSignal,
    }
  );

  return transformOtherProfile(data);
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
    verificationState: data.verification_state,
    isProfileVerified: data.is_profile_verified,
    userMoveRegion: userRegionTransformer({
      user_moves_region: data.user_moves_region,
    }).userMovesRegion,
  };
};

export { getOtherUserProfile, getUserProfile, saveUserProfile };

import { fetcher, getHeaders } from '../../../utils';
import {
  GetOtherUserProfileAPI,
  GetUserProfileAPI,
  NearbyRegionApiResponse,
  NearbyRegionApiResponseRaw,
  RegisterProfileViewPayload,
  SaveAltEmailApiPayload,
  SaveInterestsApiResponse,
  SaveInterestsPayload,
  SaveUserProfileAPI,
  SaveUserProfileAPIResponse,
  ToggleEmailNotificationStatusApiPayload,
  UserProfileRawData,
  ViewProfileApiResponse,
} from './types';
import { convertProfileDataToPayload, convertResToProfileData } from './utils';

import { BasePayload } from '@api/misc/app/types';
import { OtherProfileRaw, UserInterestRaw } from '@types';
import { mapValueToReviewState } from '@utils';
import { convertKeysToCamel } from '@utils/utility';
import transformOtherProfile from './utils/otherProfileTransformer';

const PATH_PREFIX_V2 = '/v2/users/profiles';
const PATH_PREFIX = '/v3/users/profiles';
const MY_PROFILE_PREFIX = '/v4/users/profiles';

const getUserProfile: GetUserProfileAPI = async ({ authToken }) => {
  const { data } = await fetcher<{ data: UserProfileRawData }>(
    `${MY_PROFILE_PREFIX}/me`,
    {
      headers: getHeaders({ authToken }),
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
  isOnboarding,
  requireOnboardingFlow = false,
}) => {
  const payload = convertProfileDataToPayload(userData);

  const data = await fetcher<SaveUserProfileAPIResponse>(
    `${MY_PROFILE_PREFIX}/me?onboarding=${isOnboarding}&require_onboarding_flow=${requireOnboardingFlow}`,
    {
      method: 'POST',
      headers: getHeaders({ authToken }),
      body: JSON.stringify(payload),
      signal: abortSignal,
    }
  );

  return {
    reviewState: mapValueToReviewState(data.review_state),
    verificationState: data.verification_state,
    isProfileVerified: data.is_profile_verified,
    profileCompletionPercentage: data.profile_completion_percentage,
    flowName: data.onboarding_flow,
  };
};

const toggleEmailNotificationStatus = async ({
  authToken,
  payload,
}: ToggleEmailNotificationStatusApiPayload) => {
  const { success } = await fetcher<{ success: boolean }>(
    `${PATH_PREFIX}/email-notifications/toggle-status`,
    {
      method: 'POST',
      headers: getHeaders({ authToken }),
      body: JSON.stringify(payload),
    }
  );

  return success;
};

const toggleDatingIntentionsStatus = async ({ authToken }: BasePayload) => {
  const { success } = await fetcher<{ success: boolean }>(
    `${PATH_PREFIX}/dating-intentions-bs-shown`,
    {
      method: 'POST',
      headers: getHeaders({ authToken }),
    }
  );

  return success;
};

const saveAltEmail = async ({ authToken, payload }: SaveAltEmailApiPayload) => {
  const { success } = await fetcher<{ success: boolean }>(
    `${PATH_PREFIX}/email-notifications`,
    {
      method: 'POST',
      headers: getHeaders({ authToken }),
      body: JSON.stringify(payload),
    }
  );

  return success;
};

const viewProfile = async ({
  authToken,
  payload,
}: RegisterProfileViewPayload) => {
  const { success, data } = await fetcher<ViewProfileApiResponse>(
    `${PATH_PREFIX}/view`,
    {
      method: 'POST',
      body: JSON.stringify(payload),
      headers: getHeaders({ authToken }),
    }
  );
  if (payload.flow_name === 'SY_FULL_VIEW') {
    return data?.sy_full_view;
  }
  return success;
};

const checkHandleAvailable = async ({ handleName, authToken }) => {
  const response = await fetcher<{
    data: {
      is_available: boolean;
    };
  }>(`${PATH_PREFIX}/community-handle-name/available?q=${handleName}`, {
    headers: getHeaders({ authToken }),
  });
  return { isAvailable: response?.data?.is_available ?? false };
};

const submitHandleName = async ({ handleName, authToken }) => {
  const response = await fetcher<{
    data: { success: boolean; is_updated: boolean };
  }>(`${PATH_PREFIX}/community-handle-name`, {
    body: JSON.stringify({ community_handle_name: handleName }),
    method: 'POST',
    headers: getHeaders({ authToken }),
  });
  return {
    success: response?.data?.success ?? false,
    isUpdated: response?.data?.is_updated ?? false,
  };
};

const getHandleNameSuggestions = async ({ authToken }) => {
  const response = await fetcher<{ data: { suggestions: string[] } }>(
    `${PATH_PREFIX}/community-handle-name/suggestions`,
    {
      headers: getHeaders({ authToken }),
    }
  );
  return response?.data ?? { suggestions: [] };
};

const getProfileReplyEnableForChat = async ({ authToken, userId }) => {
  const { data } = await fetcher<{ data: { is_eligible: boolean } }>(
    `${PATH_PREFIX}/${userId}/reply-on-profile`,
    {
      headers: getHeaders({ authToken }),
    }
  );
  return data?.is_eligible ?? false;
};
const getNearbyRegions = async () => {
  const response = await fetcher<NearbyRegionApiResponseRaw>(
    `${PATH_PREFIX_V2}/me/nearby-regions`
  );
  return convertKeysToCamel(response.data) as NearbyRegionApiResponse['data'];
};

const saveInterests = async ({
  interests,
  authToken,
}: SaveInterestsPayload): Promise<{
  success: boolean;
  interests: UserInterestRaw[];
  profileCompletionPercentage: number;
}> => {
  const response = await fetcher<SaveInterestsApiResponse>(
    `${PATH_PREFIX_V2}/me/interests`,
    {
      body: JSON.stringify({ interests }),
      method: 'POST',
      headers: getHeaders({ authToken }),
    }
  );
  return {
    success: response?.data?.success ?? false,
    interests: response?.data?.interests ?? [],
    profileCompletionPercentage:
      response?.data?.profile_completion_percentage ?? 0,
  };
};

export {
  saveInterests,
  checkHandleAvailable,
  getHandleNameSuggestions,
  getNearbyRegions,
  getOtherUserProfile,
  getProfileReplyEnableForChat,
  getUserProfile,
  saveAltEmail,
  saveUserProfile,
  submitHandleName,
  toggleDatingIntentionsStatus,
  toggleEmailNotificationStatus,
  viewProfile,
};

import type {
  AdvancedFiltersAPIResponse,
  AdvancedFiltersPayload,
  BaseAPIResponse,
  GetMatchEquationAPIPayload,
  GetMatchEquationAPIResponse,
  GetShowFeedbackAPIResponseRaw,
  GetShowFeedbackPayload,
  GetSingleSchmoozedYouMatchAPIPayload,
  GetSingleSchmoozedYouMatchAPIResponse,
  GetSyFiltersAPIResponseRaw,
  GetUndoSnoozeProfilesAPIPayload,
  GetUndoSnoozeProfilesAPIResponse,
  InviteCrushAPIResponse,
  InvitedCrushAPIRawResponse,
  MatchFeedbackPayload,
  ReactToMatchAPIPayload,
  ReactToMatchAPIRawPayload,
  ReactToMatchAPIResponse,
  UpdateOracleFeedbackPayload,
  UpdateSyFiltersPayload,
} from './types';
import {
  GlobalAISerchHistoryResponse,
  GlobalAISerchHistoryResponseRaw,
  GlobalSerchMiniProfiles,
  GlobalSerchMiniProfilesRaw,
  MatchProfile,
  MatchRaw,
  OracleCuratedForYouCategorie,
  OracleCuratedForYouRaw,
  SyMiniViewRaw,
  WidgetDetailsRaw,
} from '@api/v3/matches/types';
import {
  crushDataTransformer,
  transformMatchReactionData,
  transformSyFilters,
} from './utils';
import { fetcher, getHeaders } from '../../utils';
import {
  transformSingleMatch,
  transformWidgetState,
} from '@api/v3/matches/utils';

import { AvailableItemRaw } from '../products/types';
import { CamelCasedPropertiesDeep } from 'type-fest';
import { convertKeysToCamel } from '@utils/utility';
import { transformAvailableItemsData } from '../products/utils';
import { transformSyMiniView } from '@api/v3/matches/utils/transformSyMiniView';
import { BasePayload } from '@api/misc/app/types';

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
  if (Array.isArray(apiPayload?.user_actions?.compliments)) {
    apiPayload.user_actions.compliments =
      apiPayload.user_actions.compliments.map((compliment) => {
        return {
          ...compliment,
          section:
            compliment.section === 'BIO' ? 'PROMPTS' : compliment.section,
        };
      });
  }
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
const updateOracleFeedback = async ({
  authToken,
  payload,
}: UpdateOracleFeedbackPayload) => {
  return await fetcher<BaseAPIResponse>(
    `${PATH_PREFIX}/pending-match/oracle/feedback`,
    {
      headers: getHeaders({ authToken }),
      body: JSON.stringify(payload),
      method: 'POST',
    }
  );
};

const getAISearchResults = async ({ searchTerm }: { searchTerm: string }) => {
  const response = await fetcher<{
    data: {
      sy_matches: SyMiniViewRaw[];
      search_id: string;
    };
  }>(`/v2/matches/schmoozed-you/nls?query_text=${searchTerm}`, {
    method: 'GET',
  });
  return {
    sy_matches: (response?.data?.sy_matches ?? []).map((match) =>
      transformSyMiniView(match)
    ),
    search_id: response?.data?.search_id ?? '',
  };
};
const getAIGlobalSearchResults = async ({
  searchTerm,
  isSuggestedQuery,
}: {
  searchTerm: string;
  isSuggestedQuery?: boolean;
}) => {
  const queryParams = new URLSearchParams({
    query_text: searchTerm,
  });

  if (isSuggestedQuery !== undefined) {
    queryParams.append('is_suggested_query', isSuggestedQuery.toString());
  }

  const response = await fetcher<{
    data: GlobalSerchMiniProfilesRaw;
  }>(
    `${PATH_PREFIX}/pending-match/nls/search-results?${queryParams.toString()}`,
    {
      method: 'GET',
    }
  );
  if (response.data.profiles) {
    response.data.profiles = response.data.profiles.map((profile) => {
      return {
        ...profile,
        revealed: false,
      };
    });
  }
  return convertKeysToCamel(response.data) as GlobalSerchMiniProfiles;
};

const getPendingMatchSearchSuggestions = async () => {
  const response = await fetcher<{
    data: {
      search_suggestions: string[];
    };
  }>(`${PATH_PREFIX}/pending-match/nls/search-suggestions`, {
    method: 'GET',
  });
  return convertKeysToCamel(response.data) as CamelCasedPropertiesDeep<{
    search_suggestions: string[];
  }>;
};

const revealPendingMatch = async ({
  userId,
  u1AiSearchId,
}: {
  userId: number;
  u1AiSearchId: string;
}) => {
  const response = await fetcher<{
    data: { pending_match: MatchRaw; purchased_item_details: AvailableItemRaw };
  }>(
    `${PATH_PREFIX}/pending-match/nls/reveal/${userId}?u1_ai_search_id=${u1AiSearchId}`,
    {
      method: 'GET',
    }
  );

  return {
    purchaseItemDetails: transformAvailableItemsData(
      response.data.purchased_item_details
    ),
    pendingMatch: transformSingleMatch(response.data.pending_match),
  };
};

const getAIGlobalSearchHistory = async ({
  queryId,
  limit,
  offset,
}: {
  queryId?: string;
  limit?: number;
  offset?: number;
}) => {
  // Build query string for GET requests
  let url = `${PATH_PREFIX}/pending-match/nls/search-history`;

  if (queryId) {
    // DELETE request - append queryId to path
    url += `/${queryId}`;
  } else {
    // GET request - append limit and offset as query params
    const params = new URLSearchParams();
    if (limit !== undefined) params.append('limit', limit.toString());
    if (offset !== undefined)
      params.append('search_after', !offset ? '' : offset.toString());
    const queryString = params.toString();
    if (queryString) url += `?${queryString}`;
  }

  const response = await fetcher<{
    data: GlobalAISerchHistoryResponseRaw;
  }>(url, {
    method: queryId ? 'DELETE' : 'GET',
  });
  return convertKeysToCamel(response.data) as GlobalAISerchHistoryResponse;
};

const getRevealPendingMatchesPaginated = async ({
  limit,
  offset,
}: {
  limit?: number;
  offset?: number;
}) => {
  // Build query string for pagination
  const params = new URLSearchParams();
  if (limit !== undefined) params.append('limit', limit.toString());
  if (offset !== undefined) params.append('offset', offset.toString());
  const queryString = params.toString();

  const url = `${PATH_PREFIX}/pending-match/nls/revealed-matches${
    queryString ? `?${queryString}` : ''
  }`;

  const response = await fetcher<{
    data: {
      pending_matches: MatchRaw[];
      pending_matches_total_count: number;
    };
  }>(url, {
    method: 'GET',
  });
  const responseData = response.data || response;

  return {
    pendingMatches: (responseData.pending_matches || []).map(
      transformSingleMatch
    ),
    pendingMatchesCountTotal: responseData.pending_matches_total_count,
  };
};

const postAISearchFeedback = async ({
  authToken,
  payload,
}: {
  authToken: string;
  payload: {
    search_id: string;
    feedback_text: string;
  };
}) => {
  const { success } = await fetcher<{ success: boolean }>(
    `${PATH_PREFIX}/schmoozed-you/nls/feedback`,
    {
      method: 'POST',
      headers: getHeaders({ authToken }),
      body: JSON.stringify(payload || '{}'),
    }
  );
  return success;
};

const requestNotifyMe = async ({ queryId }: { queryId: string }) => {
  const { data } = await fetcher<{
    data: {
      success: boolean;
    };
  }>(`${PATH_PREFIX}/pending-match/nls/notify-me/${queryId}`, {
    method: 'GET',
  });
  return data;
};

const getOracleCuratedForYou = async () => {
  const response = await fetcher<{
    data: OracleCuratedForYouRaw;
  }>(`${PATH_PREFIX}/pending-match/oracle/curated-for-you`, {
    method: 'GET',
  });

  return {
    categories: convertKeysToCamel(
      response.data.categories
    ) as OracleCuratedForYouCategorie[],
    captureAboutMe: response.data.capture_about_me,
    captureIdealMatch: response.data.capture_ideal_match,
    anyAboutMeData: response.data.any_about_me_data,
    anyIdealMatchData: response.data.any_ideal_match_data,
    state: response.data.state,
    shouldEnableNotify: response.data.should_enable_notify,
    curationId: response.data?.curation_id,
  };
};

const getOracleRevealPendingMatchesPaginated = async ({
  limit,
  offset,
}: {
  limit?: number;
  offset?: number;
}) => {
  // Build query string for pagination
  const params = new URLSearchParams();
  if (limit !== undefined) params.append('limit', limit.toString());
  if (offset !== undefined) params.append('offset', offset.toString());
  const queryString = params.toString();

  const url = `${PATH_PREFIX}/pending-match/oracle/revealed-matches${
    queryString ? `?${queryString}` : ''
  }`;

  const response = await fetcher<{
    data: {
      pending_matches: MatchRaw[];
      pending_matches_total_count: number;
    };
  }>(url, {
    method: 'GET',
  });
  const responseData = response.data || response;

  return {
    pendingMatches: (responseData.pending_matches || []).map(
      transformSingleMatch
    ),
    pendingMatchesCountTotal: responseData.pending_matches_total_count,
  };
};

const requestOracleNotifyMe = async ({ authToken }: BasePayload) => {
  const { success } = await fetcher<{ success: boolean }>(
    `${PATH_PREFIX}/pending-match/oracle/notify-me`,
    {
      method: 'POST',
      headers: getHeaders({ authToken }),
      body: JSON.stringify({ should_notify: true }),
    }
  );
  return success;
};

const revealOraclePendingMatch = async ({
  userId,
  curationId,
}: {
  userId: number;
  curationId?: string;
}) => {
  const queryParams = curationId ? `?curation_id=${curationId}` : '';
  const response = await fetcher<{
    data: { pending_match: MatchRaw; purchased_item_details: AvailableItemRaw };
  }>(`${PATH_PREFIX}/pending-match/oracle/reveal/${userId}${queryParams}`, {
    method: 'GET',
  });

  return {
    purchaseItemDetails: transformAvailableItemsData(
      response.data.purchased_item_details
    ),
    pendingMatch: transformSingleMatch(response.data.pending_match),
  };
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
  return response.data;
};

const sendMatchFeedback = async ({
  authToken,
  payload,
  otherUserId,
}: MatchFeedbackPayload) => {
  return await fetcher<BaseAPIResponse>(
    `${PATH_PREFIX}/feedback/${otherUserId}`,
    {
      headers: getHeaders({ authToken }),
      body: JSON.stringify(payload),
      method: 'POST',
    }
  );
};

const boostProfile = async () => {
  const { data } = await fetcher<{
    data: {
      purchased_item_details: {
        items_available: {
          boost_profile: number;
        };
        items_allocated: {
          boost_profile: number;
        };
      };
    };
  }>(`${PATH_PREFIX}/profile-boost/activate`, {
    method: 'POST',
    body: JSON.stringify({}),
  });
  return data;
};

const getUndoSnoozeProfiles = async ({
  authToken,
  abortSignal,
}: GetUndoSnoozeProfilesAPIPayload) => {
  const { data } = await fetcher<GetUndoSnoozeProfilesAPIResponse>(
    `${PATH_PREFIX}/last-snoozed-profile`,
    { headers: getHeaders({ authToken }), signal: abortSignal }
  );

  const format = (match?: MatchRaw) =>
    match?.other_user_profile ? transformSingleMatch(match) : undefined;
  return {
    userVariant: data.user_variant,
    schmoozedYou: format(data.profiles.SCHMOOZED_YOU),
    pendingMatch: format(),
    shortcut: format(data.profiles.SHORTCUT),
    aiSearch: format(data.profiles.U1_AI_SEARCH_REVEAL),
  };
};

const getFullViewForUserIds = async (
  userIds: number[]
): Promise<MatchProfile[]> => {
  const queryString = userIds.map((userId) => `user_id=${userId}`).join('&');
  const response = await fetcher<{
    data: {
      sy_matches: MatchRaw[];
    };
  }>(`${PATH_PREFIX}/schmoozed-you/full-view?${queryString}`, {
    method: 'GET',
  });
  return response.data.sy_matches.map((match) => transformSingleMatch(match));
};

const getWidget = async () => {
  const response = await fetcher<{
    data: {
      show_widget: boolean;
      widget_details: WidgetDetailsRaw;
    };
  }>(`${PATH_PREFIX}/widget`, {
    method: 'GET',
  });
  return transformWidgetState({
    show_widget: response.data.show_widget,
    widget_details: response.data.widget_details,
  });
};

const callPokeFirstView = async ({
  authToken,
  payload,
}: {
  authToken: string;
  payload: {
    user_ids: number[];
  };
}) => {
  const { data } = await fetcher<{
    data: {
      success: boolean;
    };
  }>(`${PATH_PREFIX}/poke-suggestion/first-view`, {
    method: 'POST',
    headers: getHeaders({ authToken }),
    body: JSON.stringify({
      ...payload,
      first_viewed_at: new Date().getTime(),
    }),
  });
  return data;
};

const updateUserFeedbackOnPendingNlsSearchResult = async ({
  authToken,
  payload,
}: {
  authToken: string;
  payload: {
    query_id: string;
    feedback_text: string;
  };
}) => {
  const { success } = await fetcher<{ success: boolean }>(
    `${PATH_PREFIX}/pending-match/nls/feedback`,
    {
      method: 'POST',
      headers: getHeaders({ authToken }),
      body: JSON.stringify(payload || '{}'),
    }
  );
  return success;
};

const setAdvancedFilters = async ({
  authToken,
  payload,
}: AdvancedFiltersPayload) => {
  return await fetcher<AdvancedFiltersAPIResponse>(
    `${PATH_PREFIX}/schmoozed-you/advanced-filters`,
    {
      headers: getHeaders({ authToken }),
      body: JSON.stringify(payload),
      method: 'POST',
    }
  );
};

const resetAdvancedFilters = async ({ authToken }: { authToken: string }) => {
  return await fetcher<AdvancedFiltersAPIResponse>(
    `${PATH_PREFIX}/schmoozed-you/advanced-filters/reset`,
    {
      headers: getHeaders({ authToken }),
      method: 'POST',
    }
  );
};

export {
  boostProfile,
  callPokeFirstView,
  getAIGlobalSearchHistory,
  getAIGlobalSearchResults,
  getAISearchResults,
  getFullViewForUserIds,
  getInvitedCrushes,
  getMatchEquation,
  getPendingMatchSearchSuggestions,
  getRevealPendingMatchesPaginated,
  getShouldShowMatchFeedback,
  getSingleSchmoozedYouMatch,
  getSyFilters,
  getUndoSnoozeProfiles,
  getWidget,
  inviteCrush,
  postAISearchFeedback,
  reactToMatch,
  requestNotifyMe,
  revealPendingMatch,
  sendMatchFeedback,
  updateSyFilters,
  updateUserFeedbackOnPendingNlsSearchResult,
  setAdvancedFilters,
  resetAdvancedFilters,
  requestOracleNotifyMe,
  revealOraclePendingMatch,
  getOracleCuratedForYou,
  updateOracleFeedback,
  getOracleRevealPendingMatchesPaginated,
};

import type {
  GetAllMatchesAPIPayload,
  GetAllMatchesAPIResponse,
  GetPendingMatchAPIResponse,
  GetPendingMatchedPayload,
  GetSchmoozedYouAPIPayload,
  GetSchmoozedYouAPIResponse,
  GetShortcutPendingMatchAPIResponse,
  GetShortcutPendingMatchedPayload,
  GetTwoXMemePendingMatchAPIResponse,
  MatchRaw,
} from './types';
import { fetcher, getHeaders } from '../../utils';
import { transformMatchList, transformWidgetState } from './utils';

import { BasePayload } from '@api/misc/app/types';
import { ReactToMatchAPIResponse } from '@api/v1/matches/types';
import { transformAvailableItemsData } from '@api/v1/products/utils';
import { transformFlowDetailItems } from '@api/v1/products/utils/transformFlowProductsData';
import { transformSchmoozedYouData } from './utils/transformSchmoozedYouData';

const PATH_PREFIX = '/v4/matches';

const getAllMatches = async ({
  abortSignal,
  authToken,
  appState,
}: GetAllMatchesAPIPayload) => {
  const {
    data: {
      match_widget,
      pending_matches,
      schmoozed_you_matches,
      successful_matches,
      total_schmoozed_you_matches_count,
    },
  } = await fetcher<GetAllMatchesAPIResponse>(
    `${PATH_PREFIX}/all?user_app_state=${appState}`,
    {
      headers: getHeaders({ authToken }),
      signal: abortSignal,
    }
  );
  return {
    matchWidget: transformWidgetState(match_widget),
    pendingMatchList: transformMatchList(pending_matches),
    schmoozedYouMatchList: transformMatchList(schmoozed_you_matches),
    successfulMatchList: transformMatchList(successful_matches),
    totalSchmoozedYouMatchesCount: total_schmoozed_you_matches_count,
  };
};

const getSchmoozedYouMatches = async ({
  abortSignal,
  authToken,
  limit,
  offset,
}: GetSchmoozedYouAPIPayload) => {
  const { data } = await fetcher<GetSchmoozedYouAPIResponse>(
    `${PATH_PREFIX}/schmoozed-you?offset=${offset}&limit=${limit}`,
    {
      headers: getHeaders({ authToken }),
      signal: abortSignal,
    }
  );
  return {
    schmoozedYouMatches: transformSchmoozedYouData(data.schmoozed_you_matches),
    totalCount: data.total_count,
  };
};

const getPendingMatches = async ({
  abortSignal,
  authToken,
}: GetPendingMatchedPayload) => {
  const { data } = await fetcher<GetPendingMatchAPIResponse>(
    `${PATH_PREFIX}/pending-match`,
    {
      headers: getHeaders({ authToken }),
      signal: abortSignal,
    }
  );
  return {
    matchWidget: transformWidgetState(data.match_widget),
    pendingMatchList: transformMatchList(data.pending_matches),
    schmoozedYouList: transformMatchList(data.schmoozed_you_matches),
    matchEquation: data.match_equation,
  };
};

const getTwoXMemePendingMatches = async ({
  abortSignal,
  authToken,
}: GetPendingMatchedPayload) => {
  const { data } = await fetcher<GetTwoXMemePendingMatchAPIResponse>(
    `${PATH_PREFIX}/pending-match/meme-exhaustion`,
    {
      headers: getHeaders({ authToken }),
      signal: abortSignal,
    }
  );
  return {
    matchWidget: transformWidgetState(data.match_widget),
    pendingMatchList: transformMatchList(data.pending_matches),
    matchEquation: data.match_equation,
  };
};

const getShortcutPendingMatches = async ({
  abortSignal,
  authToken,
  offset,
  limit = 50,
}: GetShortcutPendingMatchedPayload) => {
  const params = new URLSearchParams({
    limit: String(limit),
    ...(offset && { offset: String(offset) }),
  });
  const url = `${PATH_PREFIX}/pending-match/shortcut?${params.toString()}`;
  const { data } = await fetcher<GetShortcutPendingMatchAPIResponse>(url, {
    headers: getHeaders({ authToken }),
    signal: abortSignal,
  });

  return {
    pendingMatchList: transformMatchList(data.pending_matches),
    pendingMatchesTotalCount: data.pending_matches_total_count ?? 0,
    blurredPhotos: data.blurred_photos ?? [],
    isEligibleForShortcutV2: data.is_eligible_for_shortcut_v2,
    isShortcutMatchAvailable: data.is_shortcut_match_available,
    isShortcutMinPostsInteracted: data.is_shortcut_min_posts_interacted,
    canScheduleReminder: data.can_schedule_reminder,
    shortcutScreen: data.shortcut_screen
      ? transformFlowDetailItems(data.shortcut_screen)
      : undefined,
    gratificationMeta:
      data.gratification_meta?.map((meta) => ({
        profilePhoto: meta.profile_photo,
      })) ?? [],
  };
};

const sendShortcutsNotifyMe = async ({ authToken }: BasePayload) => {
  const { success } = await fetcher<{ success: boolean }>(
    `${PATH_PREFIX}/pending-match/shortcut/notify-me`,
    {
      method: 'POST',
      headers: getHeaders({ authToken }),
    }
  );
  return success;
};
const getPokeProfiles = async (limit: number, excluded: number[]) => {
  try {
    const { data } = await fetcher<{
      data: { suggestions: MatchRaw[]; total_poke_suggestion_cnt: number };
    }>(
      `/v1/matches/poke/suggestions?limit=${limit}&exclude=${excluded.join(
        ','
      )}`,
      {
        method: 'GET',
      }
    );
    return {
      totalPokeSuggestionCount: data.total_poke_suggestion_cnt,
      suggestions: transformMatchList(data.suggestions),
    };
  } catch (err) {
    //   return transformMatchList(testData.data)
    throw new Error(err);
  }
};
const sendPoke = async ({
  otherUserId,
  pokeNote,
  isHidden = false,
}: {
  otherUserId: number;
  pokeNote?: string | null;
  isHidden?: boolean;
}) => {
  const { data } = await fetcher<ReactToMatchAPIResponse>(`/v1/matches/poke`, {
    method: 'POST',
    body: JSON.stringify({
      other_user_id: otherUserId,
      poke_note: pokeNote,
      is_hidden: isHidden,
    }),
  });
  return transformAvailableItemsData(data.purchased_item_details);
};
export {
  getAllMatches,
  getSchmoozedYouMatches,
  getPendingMatches,
  getTwoXMemePendingMatches,
  getShortcutPendingMatches,
  sendShortcutsNotifyMe,
  getPokeProfiles,
  sendPoke,
};

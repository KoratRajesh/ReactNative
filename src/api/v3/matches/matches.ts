import type {
  GetAllMatchesAPIPayload,
  GetAllMatchesAPIResponse,
  GetTwoXMemePendingMatchAPIResponse,
  GetPendingMatchAPIResponse,
  GetPendingMatchedPayload,
  GetSchmoozedYouAPIPayload,
  GetSchmoozedYouAPIResponse,
} from './types';
import { fetcher, getHeaders } from '../../utils';
import { transformMatchList, transformWidgetState } from './utils';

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

export {
  getAllMatches,
  getSchmoozedYouMatches,
  getPendingMatches,
  getTwoXMemePendingMatches,
};

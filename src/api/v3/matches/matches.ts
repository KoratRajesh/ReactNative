import { transformMatchList, transformWidgetState } from './utils';
import { fetcher, getHeaders } from '../../utils';

import type {
  GetAllMatchesAPIPayload,
  GetAllMatchesAPIResponse,
} from './types';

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

export { getAllMatches };

import { transformMatchLists, transformWidgetStates } from './utils';
import { fetcher, getHeaders } from '../../utils';

import type {
  GetAllMatchesAPIPayload,
  GetAllMatchesAPIResponse,
} from './typess';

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
    },
  } = await fetcher<GetAllMatchesAPIResponse>(
    `${PATH_PREFIX}/all?user_app_state=${appState}`,
    {
      headers: getHeaders({ authToken }),
      signal: abortSignal,
    }
  );
  console.log(pending_matches.length, schmoozed_you_matches.length);
  return {
    matchWidget: transformWidgetStates(match_widget),
    pendingMatchList: transformMatchLists(pending_matches),
    schmoozedYouMatchList: transformMatchLists(schmoozed_you_matches),
    successfulMatchList: transformMatchLists(successful_matches),
  };
};

export { getAllMatches };

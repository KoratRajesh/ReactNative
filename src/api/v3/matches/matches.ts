import { transformMatchList, transformWidgetState } from './utils';
import { fetcher, getHeaders } from '../../utils';

import type {
  GetAllMatchesAPIPayload,
  GetAllMatchesAPIResponse,
} from './types';
import { transformAvailableItemsData } from '@api/v1/products/utils';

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
      purchased_item_details,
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
    purchasedItemsDetails: transformAvailableItemsData(purchased_item_details),
  };
};

export { getAllMatches };

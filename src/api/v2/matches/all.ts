import { transformMatchList } from './utils';
import { fetcher, getHeaders } from '../../utils';

import type {
  GetAllMatchesAPIPayload,
  GetAllMatchesAPIResponse,
} from './types';

const PATH_PREFIX = '/v2/matches';

const getAllMatches = async ({
  abortSignal,
  authToken,
}: GetAllMatchesAPIPayload) => {
  const { data, success } = await fetcher<GetAllMatchesAPIResponse>(
    `${PATH_PREFIX}/all`,
    {
      headers: getHeaders({ authToken }),
      signal: abortSignal,
    }
  );

  if (!success) {
    throw new Error('Failed to fetch matches');
  }

  const matchList = transformMatchList(data.matches);
  return {
    matchList,
    dummyProfileList: data.end_state_details.locked_match.map((dummyData) => ({
      profilePicUrl: dummyData.profile_photo,
    })),
    recoStatus: data.end_state_details.name,
  };
};

export { getAllMatches };

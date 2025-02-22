import { GetSchmoozedYouAPIResponse, SyMatchesResponse } from '../types';

import { transformSingleMatch } from '../../../v3/matches/utils';

const transformSchmoozedYouData = (
  rawData: GetSchmoozedYouAPIResponse
): SyMatchesResponse => {
  return {
    success: rawData.success,
    data: {
      totalVerifiedProfiles: rawData.data.total_verified_profiles ?? 0,
      totalSyMatchesCount: rawData.data.total_sy_matches_count ?? 0,
      bucketedSyMatches: rawData.data.bucketed_sy_matches.map((bucket) => {
        return {
          id: bucket.id,
          name: bucket.name,
          remainingCount: bucket.remaining_count,
          slotLimit: bucket.slot_limit,
          slotPriority: bucket.slot_priority,
          matches: bucket.matches.map((match) => {
            return transformSingleMatch(match);
          }),
        };
      }),
    },
  };
};

export default transformSchmoozedYouData;

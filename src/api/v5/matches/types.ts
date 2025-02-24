import { CamelCasedPropertiesDeep } from 'type-fest';
import { MatchRaw } from '../../v3/matches/types';

export type GetSchmoozedYouAPIPayload = {
  authToken: string;
  refresh_buckets?: number[];
  onlyVerifiedProfiles: boolean;
};
export type GetSchmoozedYouAPIResponse = {
  success: boolean;
  data: {
    total_verified_profiles: number;
    total_sy_matches_count: number;
    bucketed_sy_matches: SyBucketRaw[];
  };
};

export type SyBucketRaw = {
  name: string;
  id: number;
  remaining_count: number;
  matches: MatchRaw[];
  slot_limit: number;
  slot_priority: number;
};

export type SyMatchesResponse = {
  success: boolean;
  data: {
    totalVerifiedProfiles: number;
    totalSyMatchesCount: number;
    bucketedSyMatches: SyBucket[];
  };
};
export type SyBucket = CamelCasedPropertiesDeep<SyBucketRaw>;

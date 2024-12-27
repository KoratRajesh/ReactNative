import { CamelCasedPropertiesDeep } from 'type-fest';
import { MatchRaw } from '../../v3/matches/types';

export type GetSchmoozedYouAPIPayload = {
  authToken: string;
  refresh_buckets?: number[];
  is_verification_filter_enabled: boolean;
};
export type GetSchmoozedYouAPIResponse = {
  success: boolean;
  data: {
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
    bucketedSyMatches: SyBucket[];
  };
};
export type SyBucket = CamelCasedPropertiesDeep<SyBucketRaw>;

import { MatchRaw, SyMiniViewRaw } from '../../v3/matches/types';

import { CamelCasedPropertiesDeep } from 'type-fest';

export type GetSchmoozedYouAPIPayload = {
  authToken: string;
  refresh_buckets?: number[];

  filter: string;
};
export type GetSchmoozedYouAPIResponse = {
  success: boolean;
  data: {
    total_verified_profiles: number;
    total_sy_matches_count: number;
    bucketed_sy_matches: SyBucketRaw[];
    total_counts: {
      total_verified_profiles: number;
      total_sy_matches_count: number;
      total_active_today_count: number;
      total_with_dating_intentions_count: number;
      total_with_prompts_count: number;
      total_with_hometown_count: number;
      total_with_religious_belief_count: number;
    };
    filter_config: {
      count_display_threshold: number;
      filters: {
        label_name: string;
        key: string;
        count_display_threshold: number;
        selected_icon_url: string;
        unselected_icon_url: string;
        backend_filter_key?: string;
        mixpanel_key: string;
        bottom_sheet_config: {
          description: string;
        };
        count: number;
      }[];
    };
  };
};

export type SyBucketRaw = {
  name: string;
  id: number;
  remaining_count: number;
  matches: SyMiniViewRaw[];
  slot_limit: number;
  slot_priority: number;
};

export type SyMatchesResponse = {
  success: boolean;
  data: {
    totalVerifiedProfiles: number;
    totalSyMatchesCount: number;
    bucketedSyMatches: SyBucket[];
    // totalCounts: {
    //   totalVerifiedProfiles: number;
    //   totalSyMatchesCount: number;
    //   totalActiveTodayCount: number;
    //   totalWithDatingIntentionsCount: number;
    //   totalWithPromptsCount: number;
    //   totalWithHometownCount: number;
    //   totalWithReligiousBeliefCount: number;
    // };
    filterConfig: {
      countDisplayThreshold: number;
      filters: {
        labelName: string;
        key: string;
        countDisplayThreshold: number;
        selectedIconUrl: string;
        unselectedIconUrl: string;
        backendFilterKey?: string;
        mixpanelKey: string;
        bottomSheetConfig: {
          description: string;
        };
        count: number;
      }[];
    };
  };
};
export type SyBucket = CamelCasedPropertiesDeep<SyBucketRaw>;

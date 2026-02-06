import { SyMiniViewRaw } from '../../v3/matches/types';

import { CamelCasedPropertiesDeep } from 'type-fest';

export type GetSchmoozedYouAPIPayload = {
  authToken: string;
  refresh_buckets?: number[];
  filter: string;
  app_requested_refresh?: boolean;
  // pagination params
  search_after?: string; // cursor value from the last match in bucket
  limit?: number; // number of matches to fetch
  bucket?: number; // specific bucket id to paginate
};
export type AdvancedFiltersRaw = {
  min_age: number;
  max_age: number;
  min_height_inches: number;
  max_height_inches: number;
  allow_beyond_max_distance: boolean;
  max_distance_km: number;
  religious_belief: string[];
  dating_intentions: string[];
  smoking_habit: string[];
  drinking_habit: string[];
  languages: string[];
};

export type GetSchmoozedYouAPIResponse = {
  success: boolean;
  data: {
    filter_config: {
      filters: {
        label_name: string;
        key: string;
        count_display_threshold: number;
        selected_icon_url: string | null;
        unselected_icon_url: string | null;
        backend_filter_key: string | null;
        mixpanel_key: string;
        bottom_sheet_config: {
          description: string;
        };
        count: number;
      }[];
    };
    bucketed_sy_matches: SyBucketRaw[];
    user_has_unlimited_likes: boolean;
    /**
    => Number of seconds after which the app should trigger a refetch.
     * When this time elapses, the app should call the API again with `app_requested_refresh` set to true.
     */
    refetch_after_secs: number;
    /**
     * Indicates whether the app should perform a complete reload and refresh with the current payload.
     *
     * When `true`:
     * - The app MUST perform a complete reload
     * - Replace EVERY bucket with the data from the current response
     * - Replace EVERY filter with the data from the current response
     * - Clear all other filter chips (they will have no data)
     * - DO NOT make another API call immediately
     *
     * This flag is set to `true` when:
     * - The app sends `app_requested_refresh=true` in the request
     * - The backend cache expires
     */
    app_should_hard_refresh: boolean;
    advanced_filters: AdvancedFiltersRaw;
  };
};

export type SyBucketRaw = {
  name: string;
  id: number;
  has_more_after: boolean;
  matches: SyMiniViewRaw[];
  unlocked_limit: number;
  locked_limit: number;
};

export type SyMatchesResponse = {
  success: boolean;
  data: {
    filterConfig: {
      filters: {
        labelName: string;
        key: string;
        countDisplayThreshold: number;
        selectedIconUrl: string | null;
        unselectedIconUrl: string | null;
        backendFilterKey: string | null;
        mixpanelKey: string;
        bottomSheetConfig: {
          description: string;
        };
        count: number;
      }[];
    };
    bucketedSyMatches: SyBucket[];
    userHasUnlimitedLikes: boolean;
    /**
     * Number of seconds after which the app should trigger a refetch.
     * When this time elapses, the app should call the API again with `app_requested_refresh` set to true.
     */
    refetchAfterSecs: number;
    /**
     * Indicates whether the app should perform a complete reload and refresh with the current payload.
     *
     * When `true`:
     * - The app MUST perform a complete reload
     * - Replace EVERY bucket with the data from the current response
     * - Replace EVERY filter with the data from the current response
     * - Clear all other filter chips (they will have no data)
     * - DO NOT make another API call immediately
     *
     * This flag is set to `true` when:
     * - The app sends `app_requested_refresh=true` in the request
     * - The backend cache expires
     */
    appShouldHardRefresh: boolean;
    advancedFilters: CamelCasedPropertiesDeep<AdvancedFiltersRaw>;
  };
};
export type SyBucket = CamelCasedPropertiesDeep<SyBucketRaw>;
export type AdvancedFilters = CamelCasedPropertiesDeep<AdvancedFiltersRaw>;

import { GetSchmoozedYouAPIResponse, SyMatchesResponse } from '../types';

import { transformSyMiniView } from '@api/v3/matches/utils/transformSyMiniView';

const transformSchmoozedYouData = (
  rawData: GetSchmoozedYouAPIResponse
): SyMatchesResponse => {
  return {
    success: rawData.success,
    data: {
      bucketedSyMatches: rawData.data.bucketed_sy_matches.map((bucket) => {
        return {
          id: bucket.id,
          name: bucket.name,
          hasMoreAfter: bucket.has_more_after,
          unlockedLimit: bucket.unlocked_limit,
          lockedLimit: bucket.locked_limit,
          matches: bucket.matches.map((match) => {
            return transformSyMiniView(match);
          }),
        };
      }),
      filterConfig: {
        filters: rawData.data.filter_config.filters.map((filter) => {
          return {
            labelName: filter.label_name,
            key: filter.key,
            selectedIconUrl: filter.selected_icon_url,
            unselectedIconUrl: filter.unselected_icon_url,
            backendFilterKey: filter.backend_filter_key,
            mixpanelKey: filter.mixpanel_key,
            bottomSheetConfig: {
              description: filter.bottom_sheet_config.description,
            },
            count: filter.count,
            countDisplayThreshold: filter.count_display_threshold,
          };
        }),
      },
      // userHasUnlimitedLikes: rawData.data.user_has_unlimited_likes,
      userHasUnlimitedLikes: true,
      refetchAfterSecs: rawData.data.refetch_after_secs,
      appShouldHardRefresh: rawData.data.app_should_hard_refresh,
      advancedFilters: {
        minAge: rawData.data.advanced_filters.min_age,
        maxAge: rawData.data.advanced_filters.max_age,
        minHeightInches: rawData.data.advanced_filters.min_height_inches,
        maxHeightInches: rawData.data.advanced_filters.max_height_inches,
        allowBeyondMaxDistance:
          rawData.data.advanced_filters.allow_beyond_max_distance,
        maxDistanceKm: rawData.data.advanced_filters.max_distance_km,
        religiousBelief: rawData.data.advanced_filters.religious_belief ?? [],
        datingIntentions: rawData.data.advanced_filters.dating_intentions ?? [],
        smokingHabit: rawData.data.advanced_filters.smoking_habit ?? [],
        drinkingHabit: rawData.data.advanced_filters.drinking_habit ?? [],
        languages: rawData.data.advanced_filters.languages ?? [],
      },
    },
  };
};

export default transformSchmoozedYouData;

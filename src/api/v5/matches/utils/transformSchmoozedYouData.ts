import { GetSchmoozedYouAPIResponse, SyMatchesResponse } from '../types';

import { transformSingleMatch } from '../../../v3/matches/utils';
import { transformSyMiniView } from '@api/v3/matches/utils/transformSyMiniView';

const transformSchmoozedYouData = (
  rawData: GetSchmoozedYouAPIResponse
): SyMatchesResponse => {
  return {
    success: rawData.success,
    data: {
      // totalCounts: {
      //   totalVerifiedProfiles:
      //     rawData.data.total_counts.total_verified_profiles ?? 0,
      //   totalSyMatchesCount:
      //     rawData.data.total_counts.total_sy_matches_count ?? 0,
      //   totalActiveTodayCount:
      //     rawData.data.total_counts.total_active_today_count ?? 0,
      //   totalWithDatingIntentionsCount:
      //     rawData.data.total_counts.total_with_dating_intentions_count ?? 0,
      //   totalWithPromptsCount:
      //     rawData.data.total_counts.total_with_prompts_count ?? 0,
      //   totalWithHometownCount:
      //     rawData.data.total_counts.total_with_hometown_count ?? 0,
      //   totalWithReligiousBeliefCount:
      //     rawData.data.total_counts.total_with_religious_belief_count ?? 0,
      // },
      totalSyMatchesCount: rawData.data.total_sy_matches_count ?? 0,
      totalVerifiedProfiles: rawData.data.total_verified_profiles ?? 0,
      bucketedSyMatches: rawData.data.bucketed_sy_matches.map((bucket) => {
        return {
          id: bucket.id,
          name: bucket.name,
          remainingCount: bucket.remaining_count,
          slotLimit: bucket.slot_limit,
          slotPriority: bucket.slot_priority,
          matches: bucket.matches.map((match) => {
            return transformSyMiniView(match);
          }),
        };
      }),
      filterConfig: {
        countDisplayThreshold:
          rawData.data.filter_config.count_display_threshold,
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
    },
  };
};

export default transformSchmoozedYouData;

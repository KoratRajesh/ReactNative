import { LocationData, LocationDataRaw } from '../types';

const transformLocationData = (data: LocationDataRaw): LocationData => {
  return {
    userMovesRegion: {
      case: data.user_moves_region.case ?? 'NA',
      currentCity: data.user_moves_region.current_city ?? '',
      isInNewCity: data.user_moves_region.is_in_new_city ?? false,
      matchCity: data.user_moves_region.match_city ?? '',
      subCase: data.user_moves_region.sub_case ?? '',
    },
    isSchmoozeAvailable: data.is_schmooze_available ?? false,
    locationPromptMeta: {
      header: data.location_prompt_meta.header ?? '',
      canDenyMatchLocation:
        data.location_prompt_meta.can_deny_match_location ?? false,
      body: data.location_prompt_meta.body ?? '',
      highlightWordsHeader:
        data.location_prompt_meta.highlight_words_header ?? [],
    },
  };
};

export default transformLocationData;

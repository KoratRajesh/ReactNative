import { LocationData, LocationDataRaw } from '../types';

const transformLocationData = (data: LocationDataRaw): LocationData => {
  return {
    userMovesRegion: {
      case: data.user_moves_region.case ?? 'NA',
      currentCity: data.user_moves_region.current_city ?? '',
      isInNewCity: data.user_moves_region.is_in_new_city ?? false,
      matchCity: data.user_moves_region.match_city ?? '',
      body: data.user_moves_region.body ?? '',
      header: data.user_moves_region.header ?? '',
      highlightWordsHeader: data.user_moves_region.highlight_words_header ?? [],
      subCase: data.user_moves_region.sub_case ?? '',
    },
  };
};

export default transformLocationData;

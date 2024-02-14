import { LocationData, LocationDataRaw } from '../types';

const transformLocationData = (data: LocationDataRaw): LocationData => {
  return {
    schmoozeRegionDetails: {
      body: data.schmooze_region_details.body,
      header: data.schmooze_region_details.header,
      regionType: data.schmooze_region_details.region_type,
    },
    userMovesRegion: {
      case: data.user_moves_region.case,
      currentCity: data.user_moves_region.current_city,
      isInNewCity: data.user_moves_region.is_in_new_city,
      matchCity: data.user_moves_region.match_city,
    },
  };
};

export default transformLocationData;

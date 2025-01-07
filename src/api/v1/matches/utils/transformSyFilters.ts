import { GetSyFiltersAPIResponse, GetSyFiltersAPIResponseRaw } from '../types';

const transformSyFilters = (
  data: GetSyFiltersAPIResponseRaw
): GetSyFiltersAPIResponse => {
  return {
    data: {
      onlyVerifiedProfiles: data.data.only_verified_profiles ?? false,
    },
    success: true,
  };
};

export default transformSyFilters;

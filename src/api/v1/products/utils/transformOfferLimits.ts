import {
  FetchOfferLimitsResponse,
  FetchOfferLimitsResponseRaw,
} from '../types';

const transformOfferLimits = (
  data: FetchOfferLimitsResponseRaw['data']
): FetchOfferLimitsResponse['data'] => {
  return {
    availableTriggerLimits: {
      premiumOffers: data.available_trigger_limits.PREMIUM_OFFERS ?? 0,
    },
  };
};

export default transformOfferLimits;

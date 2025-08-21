import { IOfferFlow } from '@api/v1/products/types';
import { PurchasableGroupTypes } from '@types';

const MonetizationFlowRoutes = ['Pricing', 'WeekendOffer', 'Offer'] as const;

type MonetizationFlowRoute = typeof MonetizationFlowRoutes[number];
type MonetizationFlowStackParamList = {
  Pricing: {
    groupType: PurchasableGroupTypes | 'ALL';
    isSwipeable: boolean;
    onSuccess?: (
      type: string,
      label: string,
      didBuyAnything?: boolean,
      count?: number
    ) => void;
    source?: string;
  };
  Offer: {
    groupType: PurchasableGroupTypes;
    flow: IOfferFlow;
    onSuccess?: (type: string, label: string) => void;
    source?: string;
  };
  WeekendOffer: undefined;
  OffersScreen: undefined;
};

export { MonetizationFlowRoutes };
export type { MonetizationFlowRoute, MonetizationFlowStackParamList };

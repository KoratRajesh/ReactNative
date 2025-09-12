import { IOfferFlow } from '@api/v1/products/types';
import { ProductFlow } from '@hooks/products/useFetchAllFlowsProducts';
import { PurchasableGroupTypes } from '@types';

const MonetizationFlowRoutes = ['Pricing', 'Offer'] as const;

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
    forAiCompliment?: boolean;
  };
  ExhaustionOffers: {
    groupType: PurchasableGroupTypes;
    flow: IOfferFlow;
    onSuccess?: (type: string, label: string) => void;
    source?: string;
  };
  OffersScreen: {
    flowName: ProductFlow;
    isTimerOnTop: boolean;
    source?: string;
  };
};

export { MonetizationFlowRoutes };
export type { MonetizationFlowRoute, MonetizationFlowStackParamList };

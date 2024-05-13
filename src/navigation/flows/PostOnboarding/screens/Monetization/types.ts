import { IOfferFlow } from '@api/v1/products/types';
import { PurchasableGroupTypes } from '@types';

const MonetizationFlowRoutes = ['Pricing'] as const;

type MonetizationFlowRoute = typeof MonetizationFlowRoutes[number];
type MonetizationFlowStackParamList = {
  Pricing: {
    groupType: PurchasableGroupTypes | 'ALL';
    isSwipeable: boolean;
    onSuccess?: (type: string, label: string, didBuyAnything?: boolean) => void;
  };
  Offer: {
    groupType: PurchasableGroupTypes;
    flow: IOfferFlow;
    onSuccess?: (type: string, label: string) => void;
  };
};

export { MonetizationFlowRoutes };
export type { MonetizationFlowRoute, MonetizationFlowStackParamList };

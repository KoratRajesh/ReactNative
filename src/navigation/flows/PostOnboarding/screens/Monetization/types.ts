import {
  AiPurchaseFlowSourceName,
  ComboOfferFlowSourceName,
  ExhaustionFlowSourceName,
  Intervention,
  PremiumTiersFlowSourceName,
  PurchasableGroupTypes,
  PurchaseFlowSourceName,
  TravelPassFlowSourceName,
} from '@types';

import { IOfferFlow, ProductDetails } from '@api/v1/products/types';
import { ProductFlow } from '@hooks/products/useFetchAllFlowsProducts';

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
    source?: PurchaseFlowSourceName;
    forAiCompliment?: boolean;
    otherUserId?: number;
  };
  ExhaustionOffers: {
    groupType: PurchasableGroupTypes;
    flow: IOfferFlow;
    onSuccess?: (type: string, label: string) => void;
    source?: ExhaustionFlowSourceName;
    otherUserId?: number;
  };
  OffersScreen: {
    flowName: ProductFlow;
    isTimerOnTop: boolean;
    source?: string;
  };
  ComboOfferScreen: {
    groupType: PurchasableGroupTypes;
    isSwipeable: boolean;
    onSuccess?: (type: string, label: string, didBuyAnything?: boolean) => void;
    source?: ComboOfferFlowSourceName;
  };
  AIPlansScreen: {
    groupType: PurchasableGroupTypes;
    isSwipeable: boolean;
    onSuccess?: (type: string, label: string, didBuyAnything?: boolean) => void;
    source?: AiPurchaseFlowSourceName;
  };
  AICallTemplateScreen: {
    groupType: PurchasableGroupTypes;
    isSwipeable: boolean;
    onSuccess?: (type: string, label: string, didBuyAnything?: boolean) => void;
    source?: AiPurchaseFlowSourceName;
  };
  TravelPassScreen: {
    groupType: PurchasableGroupTypes;
    source?: TravelPassFlowSourceName;
  };
  PremiumTiers: {
    groupType: PurchasableGroupTypes;
    source?: PremiumTiersFlowSourceName;
    onPaymentSuccess?: () => void;
  };
  PremiumOffers: {
    flowName: ProductFlow;
    isTimerOnTop: boolean;
    source?: string;
  };
  PremiumNudge: {
    data: Intervention;
  };
};

export type SelectedPlan = {
  id: string;
  label: string;
  productDetails: ProductDetails;
  isDisabled: boolean;
  price: number;
  selectedOfferId?: string;
  validityType?: string;
};

export { MonetizationFlowRoutes };
export type { MonetizationFlowRoute, MonetizationFlowStackParamList };

import { Baseplan, OfferVisibleOn, PurchasableGroupTypes } from '@types';

export type Props = {
  parentScreen: OfferVisibleOn;
  groupType: PurchasableGroupTypes;
  setButtonLabel: (label: string) => void;
  setSelectedBasePlan: (plan: Baseplan) => void;
};

export type FetchOffersProps = {
  baseplans: Baseplan[];
};

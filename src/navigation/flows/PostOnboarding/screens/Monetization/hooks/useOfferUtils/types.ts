import { Baseplan, OfferVisibleOn } from '@types';

export type Props = {
  parentScreen: OfferVisibleOn;
  setButtonLabel: (label: string) => void;
  setSelectedBasePlan: (plan: Baseplan) => void;
  setSelectedDiscount?: (discount: number) => void;
};

export type FetchOffersProps = {
  baseplans: Baseplan[];
};

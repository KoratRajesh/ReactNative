import { Baseplan, OfferVisibleOn } from '@types';

export type Props = {
  parentScreen: OfferVisibleOn;
};

export type FetchOffersProps = {
  baseplans: Baseplan[];
};

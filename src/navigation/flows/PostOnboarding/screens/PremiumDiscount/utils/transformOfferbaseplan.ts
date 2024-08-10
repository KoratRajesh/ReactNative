import { Baseplan, OfferVisibleOn } from '@types';

const transformOfferbaseplan = (
  plan: Baseplan,
  visibleOn: OfferVisibleOn
): Baseplan[] => {
  const baseplans: Baseplan[] = [];
  const offers = plan.offers;
  for (const offer of offers) {
    if (offer.visibleOn.includes(visibleOn)) {
      baseplans.push({
        ...plan,
        price: offer.price,
        priceBeforeDiscount: offer.priceBeforeDiscount,
        discountPercentage: offer.discountPercentage,
        pricePerUnit: offer.pricePerUnit,
        pricePerUnitBeforeDiscount: offer.pricePerUnitBeforeDiscount,
        selectedOfferId: offer.id,
      });
    }
  }
  return baseplans;
};

export default transformOfferbaseplan;

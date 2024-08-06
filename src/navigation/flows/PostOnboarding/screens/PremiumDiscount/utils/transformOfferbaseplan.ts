import { Baseplan } from '@types';

const transformOfferbaseplan = (plan: Baseplan): Baseplan => {
  return {
    ...plan,
    price: plan.offers[0].price,
    priceBeforeDiscount: plan.offers[0].priceBeforeDiscount,
    discountPercentage: plan.offers[0].discountPercentage,
    pricePerUnit: plan.offers[0].pricePerUnit,
    pricePerUnitBeforeDiscount: plan.offers[0].pricePerUnitBeforeDiscount,
  };
};

export default transformOfferbaseplan;

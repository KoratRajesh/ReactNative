import { ProductDetails } from '@api/v1/products/types';
import { SelectedPlan } from '../screens/Pricing/types';
import generatePlanLabelInfoForFlow from './generatePlanLabelInfoForFlow';

const getPopularPlanIdsForFlow = (list: ProductDetails[][]) => {
  const basePlansMap = new Map<string, SelectedPlan>();
  list.forEach((itemGroup) => {
    itemGroup.forEach((item) => {
      if (item.isPopular) {
        basePlansMap.set(item.basePlanIdentifier, {
          id: item.basePlanIdentifier,
          label: generatePlanLabelInfoForFlow(
            item,
            item.type === 'CONSUMABLE',
            item.groupType
          ).label,
          productDetails: item,
          isDisabled: item.isDisabled,
          price: item.price,
          selectedOfferId: item.offerIdentifier,
        });
      }
    });
  });
  const popularPlanIds = Array.from(basePlansMap.values());
  return { popularPlanIds };
};

export default getPopularPlanIdsForFlow;

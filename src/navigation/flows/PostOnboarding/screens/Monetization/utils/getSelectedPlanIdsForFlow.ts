import { ProductDetails } from '@api/v1/products/types';
import { SelectedPlan } from '../screens/Pricing/types';
import generatePlanLabelInfoForFlow from './generatePlanLabelInfoForFlow';

const getSelectedPlanIdsForFlow = (list: ProductDetails[][]) => {
  const basePlansMap = new Map<string, SelectedPlan>();
  list.forEach((itemGroup) => {
    itemGroup.forEach((item) => {
      if (item.isDefaultSelected) {
        const plan: SelectedPlan = {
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
        };
        basePlansMap.set(item.basePlanIdentifier, plan);
      }
    });
  });
  const selectedPlanIds = Array.from(basePlansMap.values());
  return { selectedPlanIds };
};

export default getSelectedPlanIdsForFlow;

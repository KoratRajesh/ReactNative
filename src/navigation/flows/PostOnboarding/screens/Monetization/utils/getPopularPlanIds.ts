import { SKU } from '@types';
import { SelectedPlan } from '../screens/Pricing/types';
import { getPurchaseButtonLabel } from '.';

const getPopularPlanIds = (list: SKU[][]) => {
  const basePlansMap = new Map<string, SelectedPlan>();
  list.forEach((itemGroup) => {
    itemGroup.forEach((item) => {
      let isDisabled = false;
      item.baseplans.forEach((plan) => {
        if (plan.isDisabled) {
          isDisabled = true;
        }
        if (plan.isPopular) {
          basePlansMap.set(plan.id, {
            id: plan.id,
            label: getPurchaseButtonLabel(
              plan,
              item.type === 'CONSUMABLE',
              item.groupType
            ).label,
            sku: item,
            isDisabled,
            price: plan.price,
          });
        }
      });
    });
  });

  const popularPlanIds = Array.from(basePlansMap.values());
  return { popularPlanIds };
};

export default getPopularPlanIds;

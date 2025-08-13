import { SKU } from '@types';
import { SelectedPlan } from '../screens/Pricing/types';
import { getPurchaseButtonLabel } from '.';

const getPopularPlanIds = (list: SKU[][]) => {
  const basePlansMap = new Map<string, SelectedPlan>();
  list.forEach((itemGroup) => {
    let hasPopularInGroup = false;
    let fallbackPlan: { plan: SKU['baseplans'][number]; item: SKU } | undefined;

    itemGroup.forEach((item) => {
      // choose first base plan from the first SKU in this group as fallback
      if (!fallbackPlan && item.baseplans.length > 0) {
        fallbackPlan = { plan: item.baseplans[0], item };
      }

      let isDisabled = false;
      item.baseplans.forEach((plan) => {
        if (plan.isDisabled) {
          isDisabled = true;
        }
        if (plan.isPopular) {
          hasPopularInGroup = true;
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

    if (!hasPopularInGroup && fallbackPlan) {
      const { plan, item } = fallbackPlan;
      basePlansMap.set(plan.id, {
        id: plan.id,
        label: getPurchaseButtonLabel(
          plan,
          item.type === 'CONSUMABLE',
          item.groupType
        ).label,
        sku: item,
        isDisabled: plan.isDisabled ?? false,
        price: plan.price,
      });
    }
  });

  const popularPlanIds = Array.from(basePlansMap.values());
  return { popularPlanIds };
};

export default getPopularPlanIds;

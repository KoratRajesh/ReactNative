import { getPurchaseButtonLabel } from '.';

const getPopularPlanIds = (list) => {
  const basePlansMap = new Map();
  list.forEach((itemGroup) => {
    itemGroup.forEach((item) => {
      let isDisabled = false;
      item.baseplans.forEach((plan) => {
        if (plan.isDisabled) {
          isDisabled = true;
        }
        if (plan.isPopular) {
          console.log(plan.id, 'plan id');
          basePlansMap.set(plan.id, {
            id: plan.id,
            label: getPurchaseButtonLabel(plan, item.type === 'CONSUMABLE')
              .label,
            sku: item,
            isDisabled,
          });
        }
      });
    });
  });

  const popularPlanIds = Array.from(basePlansMap.values());
  return { popularPlanIds };
};

export default getPopularPlanIds;

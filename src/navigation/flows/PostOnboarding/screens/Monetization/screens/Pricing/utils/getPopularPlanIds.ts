import { getPurchaseButtonLabel } from '.';

const getPopularPlanIds = (list) => {
  const skus: string[] = [];
  const basePlansMap = new Map();
  list.forEach((itemGroup) => {
    itemGroup.forEach((item) => {
      item.baseplans.forEach((plan) => {
        if (plan.isPopular) {
          basePlansMap.set(plan.id, {
            id: plan.id,
            label: getPurchaseButtonLabel(plan, item.type === 'CONSUMABLE')
              .label,
            sku: item,
          });
        }
        if (!skus.includes(plan.skuId)) {
          skus.push(plan.skuId);
        }
      });
    });
  });

  const popularPlanIds = Array.from(basePlansMap.values());
  return { popularPlanIds, skus };
};

export default getPopularPlanIds;

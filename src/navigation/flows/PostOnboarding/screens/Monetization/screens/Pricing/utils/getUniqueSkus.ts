import { PurchasableGroupTypes, SKU } from '@types';

const getUniqueSkus = (
  data: Record<PurchasableGroupTypes, SKU[]>
): Record<string, string[]> => {
  const uniqueSkuIds = {
    CONSUMABLE: new Set(),
    SUBSCRIPTION: new Set(),
  };

  for (const groupData of Object.values(data)) {
    for (const item of groupData) {
      uniqueSkuIds[item.type].add(item.skuId);
    }
  }

  return {
    consumable: Array.from(uniqueSkuIds.CONSUMABLE) as string[],
    subscription: Array.from(uniqueSkuIds.SUBSCRIPTION) as string[],
  };
};

export default getUniqueSkus;

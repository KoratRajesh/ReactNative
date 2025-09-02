import { FlowScreenProductsResponse } from '@api/v1/products/types';

const getUniqueSkusForFlow = (allProducts: FlowScreenProductsResponse[]) => {
  const consumable = new Set<string>();
  const nonConsumable = new Set<string>();

  allProducts.forEach((product) => {
    product.productDetails.forEach((sku) => {
      if (sku.type === 'CONSUMABLE') {
        consumable.add(sku.productSkuId);
      } else {
        nonConsumable.add(sku.productSkuId);
      }
    });
  });

  return {
    consumable: Array.from(consumable),
    nonConsumable: Array.from(nonConsumable),
  };
};

export default getUniqueSkusForFlow;

import {
  FlowProducts,
  ProductFlow,
} from '@hooks/products/useFetchFlowProducts';

const getUniqueSkusForFlow = (
  flowProducts: FlowProducts,
  flowName: ProductFlow
) => {
  const uniqueSkus = flowProducts.data[flowName].productDetails
    .map((product) => {
      if (product.type === 'CONSUMABLE') {
        return product.skuId;
      }
    })
    .filter((sku) => sku !== undefined);

  return uniqueSkus;
};

export default getUniqueSkusForFlow;

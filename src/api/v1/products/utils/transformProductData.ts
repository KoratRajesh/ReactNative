import {
  BasePlan,
  BasePlanRaw,
  ProductData,
  ProductDataRaw,
  SKU,
  SKURaw,
} from '@types';

const baseplanTransformer = (baseplans: BasePlanRaw[]) => {
  const transformedPlans: BasePlan[] = baseplans.map((baseplan) => {
    return {
      discountPercentage: baseplan.discount_percentage,
      id: baseplan.id,
      isPopular: baseplan.is_popular,
      price: baseplan.price,
      priceBeforeDiscount: baseplan.price_before_discount,
      validityCount: baseplan.validity_count,
      validityType: baseplan.validity_type,
      items: baseplan.items.map((item) => ({
        name: item.name,
        itemLimit: item.item_limit,
        itemLimitType: item.item_limit_type,
      })),
    };
  });
  return transformedPlans;
};

const skuTransformer = (sku: SKURaw[]) => {
  const transformedSku: SKU[] = sku.map((sku) => ({
    baseplans: baseplanTransformer(sku.baseplans),
    sku_id: sku.sku_id,
    type: sku.type,
  }));
  return transformedSku;
};

const transformProductData = (product: ProductDataRaw): ProductData => {
  const transformedData: ProductData = {
    appstore: {
      '2xMemes': skuTransformer(product.appstore['2x_memes']),
      compliments: skuTransformer(product.appstore.compliments),
      superlikes: skuTransformer(product.appstore.superlikes),
      subscriptions: skuTransformer(product.appstore.subscriptions),
    },
    playstore: {
      '2xMemes': skuTransformer(product.playstore['2x_memes']),
      compliments: skuTransformer(product.playstore.compliments),
      superlikes: skuTransformer(product.playstore.superlikes),
      subscriptions: skuTransformer(product.playstore.subscriptions),
    },
  };

  return transformedData;
};
export default transformProductData;

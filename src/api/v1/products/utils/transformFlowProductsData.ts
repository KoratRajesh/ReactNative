import {
  FetchFlowProductsRawResponse,
  FetchFlowProductsResponse,
  ProductDetailsRaw,
} from '../types';

const transformFlowProducts = (
  data: FetchFlowProductsRawResponse['data']
): FetchFlowProductsResponse => {
  const transformedData: FetchFlowProductsResponse = {};

  Object.entries(data).forEach(([key, value]) => {
    transformedData[key] = value.map((item) => {
      return {
        templateDetails: {
          templateId: item.template_details.template_id,
          label: item.template_details.label,
          iconUrl: item.template_details.icon_url,
        },
        productDetails: item.product_details.map(
          (product: ProductDetailsRaw) => {
            return {
              productSkuId: product.product_sku_id,
              basePlanIdentifier: product.base_plan_identifier,
              type: product.type,
              validityType: product.validity_type,
              validityCount: product.validity_count,
              priceBeforeDiscount: product.price_before_discount,
              discountPercentage: product.discount_percentage,
              isPopular: product.is_popular,
              items: product.items.map((item) => {
                return {
                  itemLimitType: item.item_limit_type,
                  itemLimit: item.item_limit,
                  name: item.name,
                };
              }),
              isDisabled: product.is_disabled,
              pricePerUnit: product.price_per_unit,
              pricePerUnitBeforeDiscount:
                product.price_per_unit_before_discount,
              isOffer: product.is_offer,
              offerIdentifier: product.offer_identifier,
              groupType: product.group_type,
              label: product.label,
              price: product.price,
              itemDescUrl: product.item_desc_url,
            };
          }
        ),
      };
    });
  });

  return transformedData;
};

export { transformFlowProducts };

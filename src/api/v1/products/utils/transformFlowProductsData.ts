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
        screenName: item.screen_name,
        templateDetails: {
          templateId: item.template_details.template_id,
          headerText: item.template_details.header_text,
          otherMeta: {
            itemSelectorText:
              item.template_details?.other_meta?.item_selector_text,
            footerText: item.template_details?.other_meta?.footer_text,
            offerExpiryPosition:
              item.template_details?.other_meta?.offer_expiry_position,
            body: item.template_details?.other_meta?.body,
          },
        },
        productDetails: item.product_details.map(
          (product: ProductDetailsRaw) => {
            return {
              productSkuId: product.product_sku_id,
              basePlanIdentifier: product.base_plan_identifier,
              type: product.type,
              groupType: product.group_type,
              validityType: product.validity_type,
              validityCount: product.validity_count,
              discountText: product.discount_text,
              label: product.label,
              labelCount: product.label_count,
              itemDescUrl: product.item_desc_url,
              items: product.items.map((i) => ({
                itemLimitType: i.item_limit_type,
                itemLimit: i.item_limit,
                name: i.name,
              })),
              price: product.price,
              pricePerUnit: product.price_per_unit,
              pricePerUnitSuffix: product.price_per_unit_suffix,
              priceBeforeDiscount: product.price_before_discount,
              pricePerUnitBeforeDiscount:
                product.price_per_unit_before_discount,
              discountPercentage: product.discount_percentage,
              isPopular: product.is_popular,
              isDisabled: product.is_disabled,
              isDefaultSelected: product.is_default_selected,
              isOffer: product.is_offer,
              offerIdentifier: product.offer_identifier,
              offerCode: product.offer_code,
              offerExpiresAt: product.offer_expires_at,
              availableOn: product.available_on,
            };
          }
        ),
      };
    });
  });

  return transformedData;
};

export default transformFlowProducts;

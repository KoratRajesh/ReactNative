import {
  DiscountedProducts,
  DiscountedProductsRaw,
  PurchasableGroupTypes,
  SKU,
} from '@types';
import { groupBy, skuTransformer } from './transformProductData';
import { Platform } from 'react-native';

/**
 * Transforms the given raw discounted products data into a structured format.
 *
 * @param {DiscountedProductsRaw} product - The raw discounted products data to transform.
 * @return {DiscountedProducts} The transformed discounted products data.
 */
const transformDiscountedProducts = (product: DiscountedProductsRaw) => {
  const transformedData: DiscountedProducts = {
    appleAppstore: {
      consumable: skuTransformer(product.apple_appstore.consumable),
      subscription: skuTransformer(product.apple_appstore.subscription ?? []),
    },
    googlePlaystore: {
      consumable: skuTransformer(product.google_playstore.consumable),
      subscription: skuTransformer(product.google_playstore.subscription ?? []),
    },
    complimentsCardMeta: {
      footerText: product.compliments_card_meta.footer_text ?? '',
      itemDescUrl: product.compliments_card_meta.item_desc_url ?? '',
      titleDesc: product.compliments_card_meta.title_desc ?? '',
    },
    supervibesCardMeta: {
      footerText: product.supervibes_card_meta.footer_text ?? '',
      itemDescUrl: product.supervibes_card_meta.item_desc_url ?? '',
      titleDesc: product.supervibes_card_meta.title_desc ?? '',
    },
  };
  const groupedData = groupBy(
    Object.values(
      transformedData[
        Platform.OS === 'ios' ? 'appleAppstore' : 'googlePlaystore'
      ]
    ).flat()
  );

  return {
    platformData: groupedData as Record<PurchasableGroupTypes, SKU[]>,
    complimentsCardMeta: transformedData.complimentsCardMeta,
    supervibesCardMeta: transformedData.supervibesCardMeta,
  };
};

export default transformDiscountedProducts;

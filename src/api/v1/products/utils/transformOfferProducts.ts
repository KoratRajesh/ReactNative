import {
  OfferProductsRaw,
  OfferProducts,
  PurchasableGroupTypes,
  SKU,
  CardMetaItemRaw,
  CardMetaItem,
} from '@types';
import { groupBy, skuTransformer } from './transformProductData';
import { Platform } from 'react-native';

const cardMetaTransformer = (metaInfo?: CardMetaItemRaw): CardMetaItem => {
  if (metaInfo) {
    return {
      footerText: metaInfo.footer_text,
      itemDescUrl: metaInfo.item_desc_url,
      titleDesc: metaInfo.title_desc,
    };
  } else {
    return {
      footerText: '',
      itemDescUrl: '',
      titleDesc: '',
    };
  }
};

/**
 * Checks if the given product has offers based on the store type.
 *
 * @param {OfferProductsRaw} product - The raw product data to check for offers.
 * @param {'appleAppstore' | 'googlePlaystore'} store - The store type to check for offers.
 * @return {boolean} Returns true if the product has offers, false otherwise.
 */
const hasOffers = (
  product: OfferProductsRaw,
  store: 'appleAppstore' | 'googlePlaystore'
): boolean => {
  if (store === 'googlePlaystore') {
    return (
      product.google_playstore.consumable.length > 0 ||
      product.google_playstore.subscription.length > 0
    );
  } else {
    return (
      product.apple_appstore.consumable.length > 0 ||
      product.apple_appstore.subscription.length > 0
    );
  }
};

/**
 * Transforms the given raw discounted products data into a structured format.
 *
 * @param {OfferProductsRaw} product - The raw discounted products data to transform.
 * @return {OfferProducts} The transformed discounted products data.
 */
const transformOfferProducts = (product: OfferProductsRaw) => {
  const transformedData: OfferProducts = {
    appleAppstore: {
      consumable: skuTransformer(product.apple_appstore.consumable),
      subscription: skuTransformer(product.apple_appstore.subscription ?? []),
    },
    googlePlaystore: {
      consumable: skuTransformer(product.google_playstore.consumable),
      subscription: skuTransformer(product.google_playstore.subscription ?? []),
    },
    cardMeta: {
      compliment: cardMetaTransformer(product.card_meta.compliment),
      readReceipt: cardMetaTransformer(product.card_meta.read_receipt),
      subscription: cardMetaTransformer(product.card_meta.subscription),
      superlike: cardMetaTransformer(product.card_meta.superlike),
      twoXMemes: cardMetaTransformer(product.card_meta.two_x_memes),
      shortcutProfile: cardMetaTransformer(product.card_meta.shortcut_profile),
    },
    hasOffers: hasOffers(
      product,
      Platform.OS === 'ios' ? 'appleAppstore' : 'googlePlaystore'
    ),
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
    cardMeta: transformedData.cardMeta,
    hasOffers: transformedData.hasOffers,
  };
};

export default transformOfferProducts;

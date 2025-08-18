import {
  Baseplan,
  BaseplanOffer,
  BaseplanOfferRaw,
  BaseplanRaw,
  ProductCardMeta,
  ProductCardMetaRaw,
  Products,
  ProductsRaw,
  PurchasableGroupTypes,
  SKU,
  SKURaw,
} from '@types';

import { Platform } from 'react-native';

const transformCardMeta = (meta?: ProductCardMetaRaw): ProductCardMeta => {
  if (meta) {
    return {
      itemDescUrl: meta.item_desc_url,
    };
  } else
    return {
      itemDescUrl: '',
    };
};

const baseplanOfferTransformer = (
  offers: BaseplanOfferRaw[]
): BaseplanOffer[] => {
  if (offers.length === 0) return [];
  return offers.map((offer) => ({
    discountPercentage: offer.discount_percentage,
    descUrl: offer.desc_url,
    visibleOn: offer.visible_on,
    id: offer.id,
    price: offer.price,
    priceBeforeDiscount: offer.price_before_discount,
    pricePerUnit: offer.price_per_unit,
    pricePerUnitBeforeDiscount: offer.price_per_unit_before_discount,
  }));
};

const baseplanTransformer = (baseplans: BaseplanRaw[]) => {
  const transformedPlans: Baseplan[] = baseplans.map((baseplan) => {
    return {
      discountPercentage: baseplan.discount_percentage,
      pricePerUnit: baseplan.price_per_unit ?? -1,
      pricePerUnitBeforeDiscount: baseplan.price_per_unit_before_discount ?? -1,
      pricePerUnitSuffix: baseplan.price_per_unit_suffix ?? '',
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
      skuId: baseplan.sku_id,
      label: baseplan.label,
      isDisabled: baseplan.is_disabled,
      itemDescUrl: baseplan.item_desc_url,
      offers: baseplanOfferTransformer(baseplan.offers),
    };
  });
  return transformedPlans;
};

export const skuTransformer = (sku: SKURaw[]) => {
  const transformedData: SKU[] = sku.map((item) => ({
    groupType: item.group_type,
    availableOn: item.available_on,
    visibleOn: item.visible_on,
    type: item.type,
    skuId: item.sku_id,
    baseplans: baseplanTransformer(item.baseplans),
    subscriptionGroupIdentifier: item.subscription_group_identifier,
    cardMeta: item.card_meta
      ? {
          iconUrl: item.card_meta?.icon_url,
          text: item.card_meta?.text,
        }
      : {
          iconUrl: '',
          text: '',
        },
  }));
  return transformedData;
};

export const groupBy = (obj: SKU[]) =>
  obj.reduce((result, current) => {
    const { groupType } = current;
    if (!result[groupType]) {
      result[groupType] = [];
    }
    result[groupType].push(current);
    return result;
  }, {});

const transformProductData = (product: ProductsRaw) => {
  const transformedData: Products = {
    appleAppstore: {
      consumable: skuTransformer(product.apple_appstore.consumable),
      subscription: skuTransformer(product.apple_appstore.subscription ?? []),
    },
    googlePlaystore: {
      consumable: skuTransformer(product.google_playstore.consumable),
      subscription: skuTransformer(product.google_playstore.subscription ?? []),
    },
    freePremium: {
      consumable: skuTransformer(product.free_premium.consumable),
      subscription: skuTransformer(product.free_premium.subscription ?? []),
    },
    cardMeta: {
      compliment: transformCardMeta(product.card_meta.compliment),
      readReceipt: transformCardMeta(product.card_meta.read_receipt),
      subscription: transformCardMeta(product.card_meta.subscription),
      superlike: transformCardMeta(product.card_meta.superlike),
      twoXMemes: transformCardMeta(product.card_meta.two_x_memes),
      shortcutProfile: transformCardMeta(product.card_meta.shortcut_profile),
    },
  };
  const groupedData = groupBy(
    Object.values(
      transformedData[
        Platform.OS === 'ios' ? 'appleAppstore' : 'googlePlaystore'
      ]
    ).flat()
  );

  const freePremium = groupBy(
    Object.values(transformedData['freePremium']).flat()
  );

  return {
    platformData: groupedData as Record<PurchasableGroupTypes, SKU[]>,
    freePremiumData: freePremium as Record<PurchasableGroupTypes, SKU[]>,
    cardMeta: transformedData.cardMeta,
  };
};

export default transformProductData;

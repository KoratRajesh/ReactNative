import {
  FetchFlowProductsRawResponse,
  FetchFlowProductsResponse,
  FlowScreenProductsResponseRaw,
  ProductDetailsRaw,
} from '../types';

export const transformFlowDetailItems = (
  item: FlowScreenProductsResponseRaw
) => {
  return {
    screenName: item.screen_name,
    offerExpiresAt: item.offer_expires_at,
    abExperiment: item.ab_experiment
      ? {
          abPlatform: item.ab_experiment.ab_platform,
          abExpName: item.ab_experiment.ab_exp_name,
          abExpVariant: item.ab_experiment.ab_exp_variant,
        }
      : undefined,
    templateDetails: {
      templateId: item.template_details.template_id,
      headerText: item.template_details.header_text,
      otherMeta: {
        itemSelectorText: item.template_details?.other_meta?.item_selector_text,
        itemDescriptionText:
          item.template_details?.other_meta?.item_description_text,
        footerMeta: item.template_details?.other_meta?.footer_meta
          ? {
              text: item.template_details?.other_meta?.footer_meta.text,
              highlightedWords:
                item.template_details?.other_meta?.footer_meta
                  .highlighted_words,
            }
          : undefined,
        offerExpiryPosition:
          item.template_details?.other_meta?.offer_expiry_position,
        body: item.template_details?.other_meta?.body,
        bgUrl: item.template_details?.other_meta?.bg_url,
        heroLottie: item.template_details?.other_meta?.hero_lottie,
        offerSticker: item.template_details?.other_meta?.offer_sticker,
        headerUrl: item.template_details?.other_meta?.header_url,
        highlightedWords: item.template_details?.other_meta?.highlighted_words,
        productAssetUrl: item.template_details?.other_meta?.product_asset_url,
        offerDetailsText: item.template_details?.other_meta?.offer_details_text,
        offerExpiresAt: item.template_details?.other_meta?.offer_expires_at,
        flipAnimAssets: item.template_details?.other_meta?.flip_anim_assets
          ? {
              bgUrl: item.template_details.other_meta.flip_anim_assets.bg_url,
              giftLottie:
                item.template_details.other_meta.flip_anim_assets.gift_lottie,
            }
          : undefined,
      },
      items: item.template_details?.items
        ? item.template_details?.items.map((i) => ({
            itemId: i.item_id,
            itemName: i.item_name,
            itemInfo: i.item_info,
            tooltipInfo: {
              title: i.tooltip_info.title,
              description: i.tooltip_info.description,
            },
          }))
        : [],
      headerList: item.template_details?.header_list
        ? item.template_details?.header_list.map((i) => ({
            columnTitle: i.column_title,
            headerText: i.header_text,
            headerBgUrl: i.header_bg_url,
            groupType: i.group_type,
            headerImageUrl: i.header_image_url,
            titleText: i.title_text,
          }))
        : [],
      products: item.template_details?.products
        ? item.template_details?.products.map((i) => ({
            heroAssetUrl: i.hero_asset_url,
            productName: i.product_name,
            productDesc: i.product_desc,
            iconAssetUrl: i.icon_asset_url,
            includesQty: i.includes__qty,
            includesUnit: i.includes__unit,
          }))
        : [],
    },
    productDetails: item.product_details.map((product: ProductDetailsRaw) => {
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
          itemInfo: i.item_info,
        })),
        price: product.price,
        pricePerUnit: product.price_per_unit,
        pricePerUnitSuffix: product.price_per_unit_suffix,
        priceBeforeDiscount: product.price_before_discount,
        pricePerUnitBeforeDiscount: product.price_per_unit_before_discount,
        discountPercentage: product.discount_percentage,
        isPopular: product.is_popular,
        isDisabled: product.is_disabled,
        isDefaultSelected: product.is_default_selected,
        isOffer: product.is_offer,
        offerType: product.offer_type,
        offerIdentifier: product.offer_identifier,
        offerCode: product.offer_code,
        availableOn: product.available_on,
        lastPurchasedText: product.last_purchased_text,
        isUpgradable: product.is_upgradable,
        upgradeText: product.upgrade_text,
        disabledText: product.disabled_text,
        priceWithoutProration: product.price_without_proration,
        psSubReplacementMode: product.ps_sub_replacement_mode,
        abExperiment: product.ab_experiment
          ? {
              abPlatform: product.ab_experiment.ab_platform,
              abExpName: product.ab_experiment.ab_exp_name,
              abExpVariant: product.ab_experiment.ab_exp_variant,
            }
          : undefined,
      };
    }),
  };
};

const transformFlowProducts = (
  data: FetchFlowProductsRawResponse['data']
): FetchFlowProductsResponse => {
  const { premium_offer_bubble_meta, boost_1_day_offer_bubble_meta } =
    data?.profile_landing_config ?? {};
  const transformedData: FetchFlowProductsResponse = {
    isIosSubscriptionOffersEnabled:
      data.is_ios_subscription_offers_enabled ?? false,
    aiProfileAssistantAvailable: data.ai_profile_assistant_available ?? false,
    freeBioAssistantAvailable: data.free_bio_assistant_available ?? false,
    profileLandingConfig: {
      premiumOfferBubbleMeta: premium_offer_bubble_meta
        ? {
            show: premium_offer_bubble_meta.show,
            discountPercentage: premium_offer_bubble_meta.discount_percentage,
            offerExpiresAt: premium_offer_bubble_meta.offer_expires_at,
            offerType: premium_offer_bubble_meta.offer_type,
            bgUrl: premium_offer_bubble_meta?.bg_url,
            offerFlowName: premium_offer_bubble_meta?.offer_flow_name,
            offerGroupType: premium_offer_bubble_meta?.offer_group_type,
            displayText: premium_offer_bubble_meta?.display_text,
          }
        : undefined,
      boost1DayOfferBubbleMeta: boost_1_day_offer_bubble_meta
        ? {
            show: boost_1_day_offer_bubble_meta.show,
            offerExpiresAt: boost_1_day_offer_bubble_meta.offer_expires_at,
            bgUrl: boost_1_day_offer_bubble_meta.bg_url,
            ctaTextL1: boost_1_day_offer_bubble_meta.cta_text_l1,
            flow: boost_1_day_offer_bubble_meta.flow,
            price: boost_1_day_offer_bubble_meta.price,
          }
        : undefined,
    },
    flowDetails: {},
  };
  Object.entries(data.flow_details).forEach(([key, value]) => {
    transformedData.flowDetails[key] = (value ?? []).map((item) =>
      transformFlowDetailItems(item)
    );
  });

  return transformedData;
};

export default transformFlowProducts;

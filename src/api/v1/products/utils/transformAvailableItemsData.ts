import { AvailableItemRaw, AvailableItems } from '../types';
import { PurchasableGroupTypes } from '@types';

const transformAvailableItemsData = (
  rawData: AvailableItemRaw
): AvailableItems => {
  const transformedData: AvailableItems = {
    itemsAllocated: {
      compliment: rawData.items_allocated?.compliment ?? -1,
      superlike: rawData.items_allocated?.superlike ?? -1,
      twoXMemes: rawData.items_allocated?.two_x_memes ?? -1,
      readReceipt: rawData.items_allocated?.read_receipt ?? -1,
      candle: rawData.items_allocated?.candle ?? -1,
      chocolate: rawData.items_allocated?.chocolate ?? -1,
      crown: rawData.items_allocated?.crown ?? -1,
      notebook: rawData.items_allocated?.notebook ?? -1,
      tea: rawData.items_allocated?.tea ?? -1,
      thuglifeSpecs: rawData.items_allocated?.thuglife_specs ?? -1,
      tissueBox: rawData.items_allocated?.tissue_box ?? -1,
      aiMessage: rawData.items_allocated?.ai_message ?? -1,
      rose: rawData.items_allocated?.rose ?? -1,
      shortcutProfile: rawData.items_allocated?.shortcut_profile ?? -1,
      poke: rawData.items_allocated?.poke ?? -1,
      rematch: rawData.items_allocated?.rematch ?? -1,
      boostProfile: rawData.items_allocated?.boost_profile ?? -1,
      boostProfile1Day: rawData.items_allocated?.boost_profile_1_day ?? -1,
      aiCallSecond: rawData.items_allocated?.ai_call_second ?? -1,
      travelPass: rawData.items_allocated?.travel_pass ?? -1,
      undoSnooze: rawData.items_allocated?.undo_snooze ?? -1,
      aiProfileAssistant: rawData.items_allocated?.ai_profile_assistant ?? -1,
      syUnlimitedLikes: rawData.items_allocated?.sy_unlimited_likes ?? -1,
      syAdvancedFilter: rawData.items_allocated?.sy_advanced_filter ?? -1,
      incognitoMode: rawData.items_allocated?.incognito_mode ?? -1,
      unlimitedRematch: rawData.items_allocated?.unlimited_rematch ?? -1,
      aiBioAssistant: rawData.items_allocated?.ai_bio_assistant ?? -1,
      aiPhotoPicker: rawData.items_allocated?.ai_photo_picker ?? -1,
      u1AiSearchReveal: rawData.items_allocated?.u1_ai_search_reveal ?? -1,
    },
    itemsAvailable: {
      superlike: rawData.items_available?.superlike ?? -1,
      compliment: rawData.items_available?.compliment ?? -1,
      twoXMemes: rawData.items_available?.two_x_memes ?? -1,
      readReceipt: rawData.items_available?.read_receipt ?? -1,
      candle: rawData.items_available?.candle ?? -1,
      chocolate: rawData.items_available?.chocolate ?? -1,
      crown: rawData.items_available?.crown ?? -1,
      notebook: rawData.items_available?.notebook ?? -1,
      tea: rawData.items_available?.tea ?? -1,
      thuglifeSpecs: rawData.items_available?.thuglife_specs ?? -1,
      tissueBox: rawData.items_available?.tissue_box ?? -1,
      aiMessage: rawData.items_available?.ai_message ?? -1,
      rose: rawData.items_available?.rose ?? -1,
      shortcutProfile: rawData.items_available?.shortcut_profile ?? -1,
      poke: rawData.items_available?.poke ?? -1,
      rematch: rawData.items_available?.rematch ?? -1,
      boostProfile: rawData.items_available?.boost_profile ?? -1,
      boostProfile1Day: rawData.items_available?.boost_profile_1_day ?? -1,
      aiCallSecond: rawData.items_available?.ai_call_second ?? -1,
      travelPass: rawData.items_available?.travel_pass ?? -1,
      undoSnooze: rawData.items_available?.undo_snooze ?? -1,
      aiProfileAssistant: rawData.items_available?.ai_profile_assistant ?? -1,
      syUnlimitedLikes: rawData.items_available?.sy_unlimited_likes ?? -1,
      syAdvancedFilter: rawData.items_available?.sy_advanced_filter ?? -1,
      incognitoMode: rawData.items_available?.incognito_mode ?? -1,
      unlimitedRematch: rawData.items_available?.unlimited_rematch ?? -1,
      aiBioAssistant: rawData.items_available?.ai_bio_assistant ?? -1,
      aiPhotoPicker: rawData.items_available?.ai_photo_picker ?? -1,
      u1AiSearchReveal: rawData.items_available?.u1_ai_search_reveal ?? -1,
    },
    premiumDetails: {
      availableOn: rawData.premium_details?.available_on ?? '',
      subscriptionEndDate: rawData.premium_details?.subscription_end_date ?? '',
      subscriptionStartDate:
        rawData.premium_details?.subscription_start_date ?? '',
      validityType: rawData.premium_details?.validity_type ?? '',
      entitlementId: rawData.premium_details?.entitlement_id ?? 0,
      autoRenewEnabled: rawData.premium_details?.auto_renew_enabled ?? false,
      renewalDate: rawData.premium_details?.renewal_date ?? '',
      subscriptionName: rawData.premium_details?.subscription_name ?? '',
      skuId: rawData.premium_details?.sku_id ?? '',
      items: rawData.premium_details?.items?.map((i) => ({
        itemLimitType: i.item_limit_type,
        itemLimit: i.item_limit,
        name: i.name,
        itemInfo: i.item_info,
      })),
      validityCount: rawData.premium_details?.validity_count ?? 0,
      price: rawData.premium_details?.price ?? 0,
      contentGroupType: rawData.premium_details?.content_group_type ?? '',
      groupType: (rawData.premium_details?.group_type ||
        'SUBSCRIPTION') as PurchasableGroupTypes,
      itemsExpiryInfo: rawData.premium_details?.items_expiry_info ?? '',
      basePlanIdentifier: rawData.premium_details?.base_plan_identifier ?? '',
    },
    otherActiveRenewableSubscription:
      rawData.other_active_renewable_subscription
        ? {
            availableOn:
              rawData.other_active_renewable_subscription?.available_on ?? '',
            subscriptionEndDate:
              rawData.other_active_renewable_subscription
                ?.subscription_end_date ?? '',
            subscriptionStartDate:
              rawData.other_active_renewable_subscription
                ?.subscription_start_date ?? '',
            validityType:
              rawData.other_active_renewable_subscription?.validity_type ?? '',
            entitlementId:
              rawData.other_active_renewable_subscription?.entitlement_id ?? 0,
            autoRenewEnabled:
              rawData.other_active_renewable_subscription?.auto_renew_enabled ??
              false,
            renewalDate:
              rawData.other_active_renewable_subscription?.renewal_date ?? '',
            subscriptionName:
              rawData.other_active_renewable_subscription?.subscription_name ??
              '',
            skuId: rawData.other_active_renewable_subscription?.sku_id ?? '',
            items: rawData.other_active_renewable_subscription?.items?.map(
              (i) => ({
                itemLimitType: i.item_limit_type,
                itemLimit: i.item_limit,
                name: i.name,
                itemInfo: i.item_info,
              })
            ),
            validityCount:
              rawData.other_active_renewable_subscription?.validity_count ?? 0,
            price: rawData.other_active_renewable_subscription?.price ?? 0,
            contentGroupType:
              rawData.other_active_renewable_subscription?.content_group_type ??
              '',
            groupType: (rawData.other_active_renewable_subscription
              ?.group_type || 'SUBSCRIPTION') as PurchasableGroupTypes,
            itemsExpiryInfo:
              rawData.other_active_renewable_subscription?.items_expiry_info ??
              '',
            basePlanIdentifier:
              rawData.other_active_renewable_subscription
                ?.base_plan_identifier ?? '',
          }
        : undefined,
    combos: rawData.combos?.map((i) => ({
      groupType: i.group_type,
      validityCount: i.validity_count,
      validityType: i.validity_type,
    })),
    hasPremium: rawData.premium_details ? true : false,
    itemsExpireAt: {
      travelPass: rawData.items_expire_at?.travel_pass,
      syUnlimitedLikes: rawData.items_expire_at?.sy_unlimited_likes,
      syAdvancedFilter: rawData.items_expire_at?.sy_advanced_filter,
      undoSnooze: rawData.items_expire_at?.undo_snooze,
      incognitoMode: rawData.items_expire_at?.incognito_mode,
      aiProfileAssistant: rawData.items_expire_at?.ai_profile_assistant,
      twoXMemes: rawData.items_expire_at?.two_x_memes,
      poke: rawData.items_expire_at?.poke,
      readReceipt: rawData.items_expire_at?.read_receipt,
      superlike: rawData.items_expire_at?.superlike,
      compliment: rawData.items_expire_at?.compliment,
      boostProfile: rawData.items_expire_at?.boost_profile,
      rematch: rawData.items_expire_at?.rematch,
      aiBioAssistant: rawData.items_expire_at?.ai_bio_assistant,
      aiPhotoPicker: rawData.items_expire_at?.ai_photo_picker,
    },
  };
  return transformedData;
};

export default transformAvailableItemsData;

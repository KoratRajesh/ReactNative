import { PurchasableGroupTypes } from '@types';
import { Platform } from 'react-native';

const storeText = Platform.OS === 'ios' ? 'App Store' : 'Google Play Store';
const metaData = {
  COMPLIMENT: 'Compliments',
  READ_RECEIPT: 'Read receipts',
  SUBSCRIPTION: 'Schmooze premium',
  SUPERLIKE: 'Supervibes',
  SUPERVIBE: 'Supervibes',
  SHORTCUT_PROFILE: 'Shortcut',
  REMATCH: 'Rematch',
  TWO_X_MEMES: '2x profiles',
  CANDLE: 'Candle',
  CHOCOLATE: 'Chocolate',
  CROWN: 'Crown',
  NOTEBOOK: 'Notebook',
  TEA: 'Tea',
  THUGLIFE_SPECS: 'Thuglife specs',
  TISSUE_BOX: 'Tissue box',
  ROSE: 'Rose',
  AI_MESSAGE: 'Ai message',
};

export const getSubscriptionText = (
  groupType: PurchasableGroupTypes,
  validity: string,
  price: number,
  items: { itemLimitType: string; itemLimit: number; name: string }[]
) => {
  const premiumText =
    groupType === 'SUBSCRIPTION_VIP'
      ? 'Max'
      : groupType === 'SUBSCRIPTION_PLUS'
      ? 'Pro'
      : 'Lite';
  const features = items
    .map((i) => metaData[i.name])
    .filter(Boolean)
    .join(' / ');
  const twoXMemes = items.find((item) => item.name === 'TWO_X_MEMES');
  const points = [
    `When you purchase ${validity} of Premium ${premiumText} Subscription, you do not own the ${validity}’s virtual items. Rather, you receive a limited right to use such virtual items for services on Schmooze such as ${features}. Check the exact product quantities you will receive when purchasing your preferred plan.`,
    `Purchase of ${validity} of Premium ${premiumText} Subscription is auto-renewable and can be cancelled anytime for the upcoming periods. To avoid charges for the next period, you must cancel the subscription before the end of the current period.`,
    `Purchase of ${validity} of Premium ${premiumText} Subscription is non-refundable.`,
    `Virtual items included in ${validity} of Premium ${premiumText} Subscription are not redeemable for any sum of money or monetary value from us unless we agree otherwise in writing.`,
    `All virtual items credited as part of ${validity} of Premium ${premiumText} Subscription expire and replenish weekly. Unused Supervibes, Compliments, Pokes, Boost, and Read Receipts expire at the end of every week and at the end of the Subscription period. Week starts on the day of purchase.`,
    twoXMemes &&
      '2x memes is applicable for every day of the Subscription period and will be exhausted at the end of the day even if the user does not consume the available meme limit.',
    `We may change the purchase price for ${validity} of Premium ${premiumText} Subscription at any time as well as the ways that you can use the virtual items. We also reserve the right to stop issuing one or more of the virtual items as part of a Premium ${premiumText} subscription.`,
    `In case of changes to price of ${validity} of Premium ${premiumText} Subscription, you will be given notice of changes at the time of renewal and an opportunity to cancel. If Schmooze changes these prices and you do not cancel your subscription, you agree that you will be charged at Schmooze's then-current pricing for ${validity} of Premium ${premiumText} Subscription.`,
    `When you purchase ${validity} of Premium ${premiumText} Subscription at a discounted price during offer period, the discounted price is only available for a specified number of Subscription cycles and you will be charged full price after that - these details will be displayed on the ${storeText} screen before you make payment.`,
    `If you delete your account or if your account is terminated by Schmooze due to breach of the general Schmooze terms and conditions, you will lose access to ${validity} of Premium ${premiumText} Subscription. If auto-renewal of the Subscription is not cancelled, you may be charged for the subsequent periods and such charges will be non-refundable.`,
    `While ${validity} of Premium ${premiumText} Subscription is active, you can upgrade to higher validity plan of Premium ${premiumText} or same / higher validity plan of higher tiers. When you purchase an upgrade, the previous plan will end and the new Subscription plan will start right away on succesful purchase.`,
    `When upgrading your Subscription from 1 Week or 1 Month Validity Plan of same or lower Subscription tier to ${validity} of Premium ${premiumText} Subscription, the price of upgrade will be calculated by deducting the pro-rated monetary value of your current Subscription basis the remaining days to expiry of the plan from the current price of ${validity} of Premium ${premiumText} Subscription. The price shown on Schmooze will be an approximate estimate and the exact price will be decided and displayed on ${storeText} screen before you make payment.`,
    `When upgrading your Subscription from ${validity} of Premium ${premiumText} Subscription to a 1 Lifetime Plan of same or higher tier, the price of upgrade will be calculated by deducting the purchase price of your ${validity} of Premium ${premiumText} Subscription from the current price of your chosen 1 Lifetime plan for upgrade. Once you purchase the upgrade to a 1 Lifetime Plan of any tier from ${validity} of Premium ${premiumText} Subscription - you will also need to cancel the auto-renewal of the ${validity} of Premium ${premiumText} Subscription, otherwise you may be charged for the subsequent periods and such charges will be non-refundable.`,
    `Purchase of ${validity} of Premium ${premiumText} Subscription is specific to a Schmooze profile and cannot be transferred to another profile. The included virtual items can be used only on this Schmooze application. Your next payment on Schmooze will be offered with the same pre-authorised Google Wallet account you originally used to get this service. You can make changes to your pre-authorised payment method at any time in your payment settings.`,
    `By continuing with this purchase you accept and agree to Schmooze’s terms & conditions. US Payments are processed by Ranga Media Inc. Non-US Payments are processed by Schmooze Private Limited.`,
  ].filter((item) => !!item);
  const text = `By completing this payment, you authorise Schmooze Private Limited to charge your authorized payment method through ${storeText} ₹${price} for ${validity} of Schmooze’s Premium Subscription and avail the virtual items provided as part of subscription (Services such as ${features} are collectively known as ‘Virtual items’) for use on Schmooze applications and accept the terms for items outlined below.\nBy completing this payment you are expressly consenting to immediate performance of the contract and you acknowledge that your cancellation rights for the subscription will be lost once you have received your virtual items from Schmooze.\n\nTerms for the virtual items included in ${validity} of Premium Subscription -`;
  return { text, points };
};

export const getLifetimeText = (
  groupType: PurchasableGroupTypes,
  price: number,
  items: { itemLimitType: string; itemLimit: number; name: string }[]
) => {
  const features = items
    .map((i) => metaData[i.name])
    .filter(Boolean)
    .join(' / ');
  const twoXMemes = items.find((item) => item.name === 'TWO_X_MEMES');
  const premiumText =
    groupType === 'SUBSCRIPTION_VIP'
      ? 'Max'
      : groupType === 'SUBSCRIPTION_PLUS'
      ? 'Pro'
      : 'Lite';

  const points = [
    `When you purchase 1 Lifetime of Premium ${premiumText} Subscription, you do not own the 1 Lifetime’s virtual items. Rather, you receive a limited right to use such virtual items for services on Schmooze such as ${features}.`,
    `Product quantities of the virtual items may vary across 1 Lifetime Plans of Premium Lite, Premium Pro, and Premium Max. Check the exact product quantities you will receive when purchasing your preferred plan.`,
    `Purchase of 1 Lifetime of Premium ${premiumText} Subscription is non-refundable.`,
    `Virtual items included in 1 Lifetime of Premium ${premiumText} Subscription are not redeemable for any sum of money or monetary value from us unless we agree otherwise in writing.`,
    `All virtual items credited as part of 1 Lifetime of Premium ${premiumText} Subscription expire and replenish weekly. Unused Supervibes, Compliments, Pokes, Boost, and Read Receipts expire at the end of every week and at the end of the Subscription period. Week starts on the day of purchase.`,
    twoXMemes &&
      `2x memes is applicable for every day of the Subscription period and will be exhausted at the end of the day even if the user does not consume the available meme limit.`,
    `We may change the purchase price for 1 Lifetime of Premium Subscription at any time as well as the ways that you can use the virtual items. We also reserve the right to stop issuing one or more of the virtual items as part of a Premium subscription.`,
    `If you delete your account or if your account is terminated by Schmooze due to breach of the general Schmooze terms and conditions, you will lose access to 1 Lifetime of Premium Subscription.`,
    `While 1 Lifetime of Premium ${premiumText} Subscription is active, you can upgrade to 1 Lifetime of Premium Pro or Premium Max whichever is of higher tier at a fixed price as shown at purchase.`,
    `When upgrading your Subscription to 1 Lifetime of Premium ${premiumText} Subscription from a 1 Week or 1 Month Validity Plan of Premium ${premiumText} or a lower Subscription tier, the price of upgrade will be calculated by deducting the purchase price of your current plan from the current price of 1 Lifetime of Premium ${premiumText} Subscription.`,
    `When you purchase an upgrade, the previous plan will end and the new Subscription plan will start right away on succesful purchase. Once you purchase an upgrade to 1 Lifetime of Premium ${premiumText} Subscription from a 1 Week or 1 Month Plan of Premium ${premiumText} or lower Subscription tier - you will also need to cancel the auto-renewal of the 1 Week or 1 Month Plan, otherwise you may be charged for the same for the subsequent periods and such charges will be non-refundable.`,
    `Purchase of 1 Lifetime of Premium ${premiumText} Subscription is specific to a Schmooze profile and cannot be transferred to another profile. The included virtual items can be used only on this Schmooze application. Your next payment on Schmooze will be offered with the same pre-authorised Google Wallet account you originally used to get this service. You can make changes to your pre-authorised payment method at any time in your payment settings.`,
    `By continuing with this purchase you accept and agree to Schmooze’s terms & conditions. US Payments are processed by Ranga Media Inc. Non-US Payments are processed by Schmooze Private Limited.`,
  ].filter((item) => !!item);
  const text = `By completing this payment, you authorise Schmooze Private Limited to charge your authorised payment method through ${storeText} ₹${price} for 1 Lifetime of Schmooze’s Premium Subscription and avail the virtual items provided as part of subscription (Services such as ${features} are collectively known as ‘Virtual items’) for use on Schmooze applications and accept the terms for items outlined below.\nBy completing this payment you are expressly consenting to immediate performance of the contract and you acknowledge that your cancellation rights for the subscription will be lost once you have received your virtual items from Schmooze.\n\nTerms for the virtual items included in 1 Lifetime of Premium Subscription -`;
  return { text, points };
};

export const getConsumableText = (
  price: number,
  label: string,
  isTwoXMemes: boolean
) => {
  const points = [
    `When you purchase or receive ${label} virtual items, you do not own the ${label} virtual items. Rather, you receive a limited right to use such virtual items for services on Schmooze such as Compliments / Supervibes / 2x memes / Shortcut / Pokes / Read Receipts / Rematch.`,
    `Purchase of ${label} virtual items is non-refundable.`,
    isTwoXMemes &&
      `2x memes is applicable for every day of the plan and will be exhausted at the end of the day even if the user does not consume the available meme limit.`,
    `We may change the purchase price for ${label} virtual items at any time as well as the ways that you can use them. We also reserve the right to stop issuing ${label} virtual items. ${label} virtual items included are not redeemable for any sum of money or monetary value from us unless we agree otherwise in writing.`,
    `If you delete your account or if your account is terminated by Schmooze due to breach of the general Schmooze terms and conditions, you will lose any accumulated Supervibes virtual items.`,
    `If you receive free or promotional ${
      label.split(' ')[1]
    } virtual items, we may expire them at any time.`,
    `Purchase of ${
      label.split(' ')[1]
    } virtual items is specific to a Schmooze profile and can be used only on this Schmooze application. Your next payment on Schmooze will be offered with the same pre-authorised Google Wallet account you originally used to get this service. You can make changes to your pre-authorised payment method at any time in your payment settings.`,
    `By continuing with this purchase you accept and agree to Schmooze’s terms & conditions. US Payments are processed by Ranga Media Inc. Non-US Payments are processed by Schmooze Private Limited.`,
  ].filter((item) => !!item);
  const text = `By completing this payment, you authorise Schmooze Private Limited to charge your authorised payment method through ${storeText}  ₹${price} for ${label}, virtual items provided as part of subscription (Services such as Compliments / Supervibes / 2x memes / Shortcut / Pokes / Read Receipts / Rematch are collectively known as ‘Virtual items’), for use on Schmooze applications and accept the terms for items outlined below.\nBy completing this payment you are expressly consenting to immediate performance of the contract and you acknowledge that your cancellation rights for ${label} will be lost once you have received your virtual items from Schmooze.\n\nTerms for ${label} virtual items -`;

  return { text, points };
};

export const getComboText = (price: number, combo: string) => {
  const points = [
    `When you purchase or receive ${combo}, you receive the component virtual items and you do not own the ${combo} virtual items. Rather, you receive a limited right to use such virtual items for services on Schmooze such as Compliments / Supervibes / 2x memes / Shortcut / Pokes / Read Receipts / Rematch / Boost.`,
    `Purchase of ${combo} virtual items is non-refundable.`,
    `We may change the purchase price for ${combo} virtual items at any time as well as the ways that you can use them. We also reserve the right to stop issuing ${combo} virtual items. ${combo} virtual items included are not redeemable for any sum of money or monetary value from us unless we agree otherwise in writing.`,
    `If you delete your account or if your account is terminated by Schmooze due to breach of the general Schmooze terms and conditions, you will lose any accumulated Supervibes virtual items.`,
    `If you receive free or promotional ${combo} virtual items, we may expire them at any time.`,
    `Purchase of ${combo} virtual items is specific to a Schmooze profile and can be used only on this Schmooze application. Your next payment on Schmooze will be offered with the same pre-authorised Google Wallet account you originally used to get this service. You can make changes to your pre-authorised payment method at any time in your payment settings.`,
    `By continuing with this purchase you accept and agree to Schmooze’s terms & conditions. US Payments are processed by Ranga Media Inc. Non-US Payments are processed by Schmooze Private Limited.`,
  ].filter((item) => !!item);
  const text = `By completing this payment, you authorise Schmooze Private Limited to charge your authorised payment method through ${storeText}  ₹${price} for ${combo}, virtual items provided as part of the package (Services such as Compliments / Supervibes / 2x memes / Shortcut / Pokes / Read Receipts / Rematch / Boost are collectively known as ‘Virtual items’), for use on Schmooze applications and accept the terms for items outlined below.\nBy completing this payment you are expressly consenting to immediate performance of the contract and you acknowledge that your cancellation rights for ${combo} will be lost once you have received your virtual items from Schmooze.\n\nTerms for ${combo} virtual items -`;

  return { text, points };
};

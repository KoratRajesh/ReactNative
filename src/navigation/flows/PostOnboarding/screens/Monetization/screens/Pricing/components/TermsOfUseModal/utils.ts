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
  validity: string,
  price: number,
  items: { itemLimitType: string; itemLimit: number; name: string }[]
) => {
  const features = items
    .map((i) => metaData[i.name])
    .filter(Boolean)
    .join(' / ');
  const twoXMemes = items.find((item) => item.name === 'TWO_X_MEMES');
  const points = [
    `When you purchase ${validity} of Premium Subscription, you do not own the ${validity}’s virtual items. Rather, you receive a limited right to use such virtual items for services on Schmooze such as ${features}.`,
    `Purchase of ${validity} of Premium Subscription is auto-renewable and can be cancelled anytime for the upcoming periods. To avoid charges for the next period, you must cancel the subscription before the end of the current period.`,
    `Purchase of ${validity} of Premium Subscription is non-refundable.`,
    `Virtual items included in ${validity} of  Premium Subscription are not redeemable for any sum of money or monetary value from us unless we agree otherwise in writing.`,
    `${features} expire and replenish weekly. Unused Supervibes and Compliments expire at the end of every week and at the end of the Subscription period.`,
    twoXMemes &&
      '2x memes is applicable for every day of the Subscription period and will be exhausted at the end of the day even if the user does not consume the available meme limit.',
    `We may change the purchase price for ${validity} of Premium Subscription at any time as well as the ways that you can use the virtual items. We also reserve the right to stop issuing one or more of the virtual items as part of a Premium subscription.`,
    `In case of changes to price of ${validity} of Premium Subscription, you will be given notice of changes at the time of renewal and an opportunity to cancel. If Schmooze changes these prices and you do not cancel your subscription, you agree that you will be charged at Schmooze's then-current pricing for ${validity} of Premium Subscription.`,
    `If you delete your account or if your account is terminated by Schmooze due to breach of the general Schmooze terms and conditions, you will lose access to ${validity} of Premium Subscription. If auto-renewal of the Subscription is not cancelled, you may be charged for the subsequent periods and such charges will be non-refundable.`,
    `While ${validity} of Premium Subscription is active, you will not be able to buy another unit of ${validity} or other types of Premium Subscription. Any new purchases of Premium Subscription can only be made after the current subscription has ended is not auto-renewed.`,
    `Purchase of ${validity} of Premium Subscription is specific to a Schmooze profile and cannot be transferred to another profile. The included virtual items can be used only on this Schmooze application. Your next payment on Schmooze will be offered with the same pre-authorised Google Wallet account you originally used to get this service. You can make changes to your pre-authorised payment method at any time in your payment settings.`,
    `By continuing with this purchase you accept and agree to Schmooze’s terms & conditions. US Payments are processed by Ranga Media Inc. Non-US Payments are processed by Schmooze Private Limited.`,
  ].filter((item) => !!item);
  const text = `By completing this payment, you authorise Schmooze Private Limited to charge your authorized payment method through ${storeText} ₹${price} for ${validity} of Schmooze’s Premium Subscription and avail the virtual items provided as part of subscription (Services such as ${features} are collectively known as ‘Virtual items’) for use on Schmooze applications and accept the terms for items outlined below.\nBy completing this payment you are expressly consenting to immediate performance of the contract and you acknowledge that your cancellation rights for the subscription will be lost once you have received your virtual items from Schmooze.\n\nTerms for the virtual items included in ${validity} of Premium Subscription -`;
  return { text, points };
};

export const getLifetimeText = (
  price: number,
  items: { itemLimitType: string; itemLimit: number; name: string }[]
) => {
  const features = items
    .map((i) => metaData[i.name])
    .filter(Boolean)
    .join(' / ');
  const twoXMemes = items.find((item) => item.name === 'TWO_X_MEMES');

  const points = [
    `When you purchase 1 Lifetime of Premium Subscription, you do not own the 1 Lifetime’s virtual items. Rather, you receive a limited right to use such virtual items for services on Schmooze such as ${features}.`,
    `Purchase of 1 Lifetime of Premium Subscription is non-refundable.`,
    `Virtual items included in 1 Lifetime of Premium Subscription are not redeemable for any sum of money or monetary value from us unless we agree otherwise in writing.`,
    `Supervibes and Compliments expire and replenish weekly. Unused Supervibes and Compliments expire at the end of every week. Week starts on the day of purchase.`,
    twoXMemes &&
      `2x memes is applicable for every day of the Subscription period and will be exhausted at the end of the day even if the user does not consume the available meme limit.`,
    `We may change the purchase price for 1 Lifetime of Premium Subscription at any time as well as the ways that you can use the virtual items. We also reserve the right to stop issuing one or more of the virtual items as part of a Premium subscription.`,
    `If you delete your account or if your account is terminated by Schmooze due to breach of the general Schmooze terms and conditions, you will lose access to 1 Lifetime of Premium Subscription.`,
    `While 1 Lifetime of Premium Subscription is active, you will not be able to purchase another Premium Subscription in the same Schmooze profile.`,
    `Purchase of 1 Lifetime of Premium Subscription is specific to a Schmooze profile and cannot be transferred to another profile. The included virtual items can be used only on this Schmooze application. Your next payment on Schmooze will be offered with the same pre-authorised Google Wallet account you originally used to get this service. You can make changes to your pre-authorised payment method at any time in your payment settings.`,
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

// export const getComboText = (combo: string, label: string) => {
//   const points = [
//     `When you purchase or receive ${combo}, you receive ${label} and ${label} virtual items, you do not own the ${label} and ${label} virtual items. Rather, you receive a limited right to use such virtual items for services on Schmooze such as Compliments / Supervibes / 2x memes / Shortcut / Pokes / Read Receipts / Rematch / Boost.`,
//     `Purchase of ${combo} virtual items is non-refundable.`,
//     `We may change the purchase price for ${combo} virtual items at any time as well as the ways that you can use them. We also reserve the right to stop issuing ${combo} virtual items. ${combo} virtual items included are not redeemable for any sum of money or monetary value from us unless we agree otherwise in writing.`,
//     `If you delete your account or if your account is terminated by Schmooze due to breach of the general Schmooze terms and conditions, you will lose any accumulated Supervibes virtual items.`,
//     `If you receive free or promotional ${
//       combo.split(' ')[1]
//     } virtual items, we may expire them at any time.`,
//     `Purchase of ${
//       combo.split(' ')[1]
//     } virtual items is specific to a Schmooze profile and can be used only on this Schmooze application. Your next payment on Schmooze will be offered with the same pre-authorised Google Wallet account you originally used to get this service. You can make changes to your pre-authorised payment method at any time in your payment settings.`,
//     `By continuing with this purchase you accept and agree to Schmooze’s terms & conditions. US Payments are processed by Ranga Media Inc. Non-US Payments are processed by Schmooze Private Limited.`,
//   ].filter((item) => !!item);
//   const text = `By completing this payment, you authorise Schmooze Private Limited to charge your authorised payment method through ${storeText}  ₹${price} for ${label}, virtual items provided as part of subscription (Services such as Compliments / Supervibes / 2x memes / Shortcut / Pokes / Read Receipts / Rematch / Boost are collectively known as ‘Virtual items’), for use on Schmooze applications and accept the terms for items outlined below.\nBy completing this payment you are expressly consenting to immediate performance of the contract and you acknowledge that your cancellation rights for ${label} will be lost once you have received your virtual items from Schmooze.\n\nTerms for ${label} virtual items -`;

//   return { text, points };
// };

import { PurchasableGroupTypes } from '@types';
import { FastImageProps } from '@d11/react-native-fast-image';

export const ICON_MAP: Partial<
  Record<PurchasableGroupTypes, FastImageProps['source']>
> = {
  BOOST_PROFILE: require('@images/common/boost.webp'),
  COMPLIMENT: require('@images/common/compliment.webp'),
  SUPERLIKE: require('@images/common/supervibe-s.webp'),
  POKE: require('@images/common/poke.webp'),
  SHORTCUT_PROFILE: require('@images/common/shortcut.webp'),
  SUBSCRIPTION: require('@images/common/premium.webp'),
  TWO_X_MEMES: require('@images/common/two_x_profile.webp'),
  AI_MESSAGE: require('@images/common/schmooze-ai.webp'),
  AI_PROFILE_ASSISTANT: require('@images/common/schmooze-ai.webp'),
  READ_RECEIPT: require('@images/common/read-receipt-icon.webp'),
  BOOST_PROFILE_1_DAY: require('@images/common/boost.webp'),
  AI_CALL_SECOND: require('@images/call_with_gradient.webp'),
  UNDO_SNOOZE: require('@images/common/undo.webp'),
  REMATCH: require('@images/common/re-match.webp'),
  TRAVEL_PASS: require('@images/common/travel_pass.webp'),
  SUBSCRIPTION_PLUS: require('@images/common/premium_plus.webp'),
  SUBSCRIPTION_VIP: require('@images/common/premium_vip.webp'),
};

export const PREMIUM_ICON_MAP: Partial<
  Record<PurchasableGroupTypes, FastImageProps['source']>
> = {
  SUBSCRIPTION: require('@images/common/premium.webp'),
  SUBSCRIPTION_PLUS: require('@images/common/premium_plus.webp'),
  SUBSCRIPTION_VIP: require('@images/common/premium_vip.webp'),
};

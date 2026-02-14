import { ColorValue } from 'react-native';
import { FastImageProps } from '@d11/react-native-fast-image';
import { PurchasableGroupTypes } from '@types';

export const ICON_MAP: Partial<
  Record<
    PurchasableGroupTypes | 'SUPERVIBE' | 'AI_PHOTO_PICKER' | 'ALL',
    FastImageProps['source']
  >
> = {
  BOOST_PROFILE: require('@images/common/boost.webp'),
  COMPLIMENT: require('@images/common/compliment.webp'),
  SUPERLIKE: require('@images/common/supervibe-s.webp'),
  SUPERVIBE: require('@images/common/supervibe-s.webp'),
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
  INCOGNITO_MODE: require('@images/common/incognito-mode.webp'),
  AI_PHOTO_PICKER: require('@images/common/schmooze-ai.webp'),
  SY_ADVANCED_FILTER: require('@images/common/advanced-filter.webp'),
  SY_UNLIMITED_LIKES: require('@images/common/unlimited-likes.webp'),
  ALL: require('@images/common/premium.webp'),
  U1_AI_SEARCH_REVEAL: require('@images/schmoozed-you-matches-screen/ai-search-payment-success.webp'),
};

export const PREMIUM_ICON_MAP: Partial<
  Record<PurchasableGroupTypes, FastImageProps['source']>
> = {
  SUBSCRIPTION: require('@images/common/premium.webp'),
  SUBSCRIPTION_PLUS: require('@images/common/premium_plus.webp'),
  SUBSCRIPTION_VIP: require('@images/common/premium_vip.webp'),
};

export const PREMIUM_INCLUDES_ICON_MAP: Partial<
  Record<
    | PurchasableGroupTypes
    | 'SUBSCRIPTION_PLUS'
    | 'SUBSCRIPTION_VIP'
    | 'AI_PHOTO_PICKER'
    | 'SUPERVIBE',
    FastImageProps['source']
  >
> = {
  SUPERLIKE: require('@images/premium-icons/supervibe.webp'),
  SUPERVIBE: require('@images/premium-icons/supervibe.webp'),
  COMPLIMENT: require('@images/premium-icons/compliment.webp'),
  SUBSCRIPTION_PLUS: require('@images/premium-icons/lite.webp'),
  BOOST_PROFILE: require('@images/premium-icons/boost.webp'),
  BOOST_PROFILE_1_DAY: require('@images/premium-icons/boost.webp'),
  REMATCH: require('@images/premium-icons/rematch.webp'),
  UNDO_SNOOZE: require('@images/premium-icons/undo-snooze.webp'),
  SY_UNLIMITED_LIKES: require('@images/premium-icons/unlimited-likes.webp'),
  SY_ADVANCED_FILTER: require('@images/premium-icons/advanced-filter.webp'),
  INCOGNITO_MODE: require('@images/premium-icons/incognito-mode.webp'),
  SUBSCRIPTION_VIP: require('@images/premium-icons/pro.webp'),
  TWO_X_MEMES: require('@images/premium-icons/two-x-memes.webp'),
  POKE: require('@images/premium-icons/poke.webp'),
  READ_RECEIPT: require('@images/premium-icons/read-receipt.webp'),
  AI_PROFILE_ASSISTANT: require('@images/premium-icons/ai-for-profile.webp'),
  AI_PHOTO_PICKER: require('@images/premium-icons/ai-for-profile.webp'),
  TRAVEL_PASS: require('@images/premium-icons/travel-pass.webp'),
};

export const PROFILE_LANDING_PREMIUM_ICON_MAP: Partial<
  Record<
    'LITE_BG' | 'LITE_TEXT' | 'PRO_BG' | 'PRO_TEXT' | 'MAX_BG' | 'MAX_TEXT',
    FastImageProps['source']
  >
> = {
  LITE_BG: require('@images/user-profile/landing-lite-bg.webp'),
  LITE_TEXT: require('@images/user-profile/landing-lite-text.webp'),
  PRO_BG: require('@images/user-profile/landing-pro-bg.webp'),
  PRO_TEXT: require('@images/user-profile/landing-pro-text.webp'),
  MAX_BG: require('@images/user-profile/landing-max-bg.webp'),
  MAX_TEXT: require('@images/user-profile/landing-max-text.webp'),
};

export const PROFILE_LANDING_PREMIUM_DISCOUNT_COLOR: Record<
  'LITE' | 'PRO' | 'MAX',
  string
> = {
  LITE: '#E1F0DD',
  PRO: '#A8BBF8',
  MAX: '#CFBCF0',
};

export const PREMIUM_NAME_TAG: Record<'LITE' | 'PRO' | 'MAX', string> = {
  LITE: 'https://drogon.schmooze.tech/v1/third-party/s3/assets/schmooze-media/static-assets/app-assets/purchase-assets/lite-badge.webp',
  PRO: 'https://drogon.schmooze.tech/v1/third-party/s3/assets/schmooze-media/static-assets/app-assets/purchase-assets/pro-badge.webp',
  MAX: 'https://drogon.schmooze.tech/v1/third-party/s3/assets/schmooze-media/static-assets/app-assets/purchase-assets/max-badge.webp',
};

export const PROFILE_LANDING_PREMIUM_BORDER_GRADIENT: Record<
  'LITE' | 'PRO' | 'MAX',
  readonly [ColorValue, ColorValue, ...ColorValue[]]
> = {
  LITE: ['#F7FFE3', '#70A1C2'],
  PRO: ['#9AB1FE', '#3B56B5'],
  MAX: ['#B9A7DA', '#5A3E8E'],
};

export const INTERESTS_ICON_MAP = {
  excitedDoge:
    'https://drogon.schmooze.tech/v1/third-party/s3/assets/schmooze-media/static-assets/app-assets/excited-doge.webp',
  art: 'https://drogon.schmooze.tech/v1/third-party/s3/assets/schmooze-media/static-assets/app-assets/art.webp',
  book: 'https://drogon.schmooze.tech/v1/third-party/s3/assets/schmooze-media/static-assets/app-assets/book.webp',
  food: 'https://drogon.schmooze.tech/v1/third-party/s3/assets/schmooze-media/static-assets/app-assets/food.webp',
  hiking:
    'https://drogon.schmooze.tech/v1/third-party/s3/assets/schmooze-media/static-assets/app-assets/hiking.webp',
  music:
    'https://drogon.schmooze.tech/v1/third-party/s3/assets/schmooze-media/static-assets/app-assets/music.webp',
  yoga: 'https://drogon.schmooze.tech/v1/third-party/s3/assets/schmooze-media/static-assets/app-assets/yoga.webp',
};

export const ZODIAC_ICON_MAP: Record<string, { blue: string; green: string }> =
  {
    aries: {
      blue: 'https://drogon.schmooze.tech/v1/third-party/s3/assets/schmooze-media/static-assets/app-assets/zodiac-signs/aries-b.webp',
      green:
        'https://drogon.schmooze.tech/v1/third-party/s3/assets/schmooze-media/static-assets/app-assets/zodiac-signs/aries-g.webp',
    },
    taurus: {
      blue: 'https://drogon.schmooze.tech/v1/third-party/s3/assets/schmooze-media/static-assets/app-assets/zodiac-signs/taurus-b.webp',
      green:
        'https://drogon.schmooze.tech/v1/third-party/s3/assets/schmooze-media/static-assets/app-assets/zodiac-signs/taurus-g.webp',
    },
    gemini: {
      blue: 'https://drogon.schmooze.tech/v1/third-party/s3/assets/schmooze-media/static-assets/app-assets/zodiac-signs/gemini-b.webp',
      green:
        'https://drogon.schmooze.tech/v1/third-party/s3/assets/schmooze-media/static-assets/app-assets/zodiac-signs/gemini-g.webp',
    },
    cancer: {
      blue: 'https://drogon.schmooze.tech/v1/third-party/s3/assets/schmooze-media/static-assets/app-assets/zodiac-signs/cancer-b.webp',
      green:
        'https://drogon.schmooze.tech/v1/third-party/s3/assets/schmooze-media/static-assets/app-assets/zodiac-signs/cancer-g.webp',
    },
    leo: {
      blue: 'https://drogon.schmooze.tech/v1/third-party/s3/assets/schmooze-media/static-assets/app-assets/zodiac-signs/leo-b.webp',
      green:
        'https://drogon.schmooze.tech/v1/third-party/s3/assets/schmooze-media/static-assets/app-assets/zodiac-signs/leo-g.webp',
    },
    virgo: {
      blue: 'https://drogon.schmooze.tech/v1/third-party/s3/assets/schmooze-media/static-assets/app-assets/zodiac-signs/virgo-b.webp',
      green:
        'https://drogon.schmooze.tech/v1/third-party/s3/assets/schmooze-media/static-assets/app-assets/zodiac-signs/virgo-g.webp',
    },
    libra: {
      blue: 'https://drogon.schmooze.tech/v1/third-party/s3/assets/schmooze-media/static-assets/app-assets/zodiac-signs/libra-b.webp',
      green:
        'https://drogon.schmooze.tech/v1/third-party/s3/assets/schmooze-media/static-assets/app-assets/zodiac-signs/libra-g.webp',
    },
    scorpio: {
      blue: 'https://drogon.schmooze.tech/v1/third-party/s3/assets/schmooze-media/static-assets/app-assets/zodiac-signs/scorpio-b.webp',
      green:
        'https://drogon.schmooze.tech/v1/third-party/s3/assets/schmooze-media/static-assets/app-assets/zodiac-signs/scorpio-g.webp',
    },
    sagittarius: {
      blue: 'https://drogon.schmooze.tech/v1/third-party/s3/assets/schmooze-media/static-assets/app-assets/zodiac-signs/sagittarius-b.webp',
      green:
        'https://drogon.schmooze.tech/v1/third-party/s3/assets/schmooze-media/static-assets/app-assets/zodiac-signs/sagittarius-g.webp',
    },
    capricorn: {
      blue: 'https://drogon.schmooze.tech/v1/third-party/s3/assets/schmooze-media/static-assets/app-assets/zodiac-signs/capricorn-b.webp',
      green:
        'https://drogon.schmooze.tech/v1/third-party/s3/assets/schmooze-media/static-assets/app-assets/zodiac-signs/capricorn-g.webp',
    },
    aquarius: {
      blue: 'https://drogon.schmooze.tech/v1/third-party/s3/assets/schmooze-media/static-assets/app-assets/zodiac-signs/aquarius-b.webp',
      green:
        'https://drogon.schmooze.tech/v1/third-party/s3/assets/schmooze-media/static-assets/app-assets/zodiac-signs/aquarius-g.webp',
    },
    pisces: {
      blue: 'https://drogon.schmooze.tech/v1/third-party/s3/assets/schmooze-media/static-assets/app-assets/zodiac-signs/pisces-b.webp',
      green:
        'https://drogon.schmooze.tech/v1/third-party/s3/assets/schmooze-media/static-assets/app-assets/zodiac-signs/pisces-g.webp',
    },
  };

export const getZodiacIcon = (sign: string, variant: 'blue' | 'green') => {
  const normalizedSign = sign?.toLowerCase()?.trim();
  return normalizedSign
    ? ZODIAC_ICON_MAP[normalizedSign]?.[variant]
    : undefined;
};

import { ICON_MAP } from '@foundation';

export const SUBSCRIPTION_CONFIG = {
  SUBSCRIPTION_VIP: {
    icon: ICON_MAP.SUBSCRIPTION_VIP,
    title: 'MAX',
  },
  SUBSCRIPTION_PLUS: {
    icon: ICON_MAP.SUBSCRIPTION_PLUS,
    title: 'PRO',
  },
  SUBSCRIPTION: {
    icon: ICON_MAP.SUBSCRIPTION,
    title: 'Premium',
  },
} as const;

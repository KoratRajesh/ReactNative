export type SwipeableItemBase = {
  blurhash: string;
  bucket: string;
  contentUrl: string;
  id: number;
  isLastItem: false;
  meta: string;
  shareUrl: string;
  type: 'image' | 'video';
};

export type PromoSwipeableItem = SwipeableItemBase & {
  isPromo: true;
  promoData: {
    actionUrl: string;
    iconUrl: string;
    label: string;
  };
};

export type MemeSwipeableItem = SwipeableItemBase & {
  isPromo: false;
  hasAudio: boolean;
  shareWith?: {
    firstName: string;
    profilePhotoUrl: string;
    userId: number;
    chatroomId: string;
    hasTooltip: boolean;
  };
};

export type SwipeableItemBase = {
  blurhash: string;
  bucket: string;
  contentUrl: string;
  id: number;
  isLastItem: false;
  shareUrl: string;
  type: 'image' | 'video';
};

export type PromoSwipeableItem = SwipeableItemBase & {
  isPromo: true;
  promoMeta: {
    ctaText: string;
    ctaUri: string;
    ctaIcon: string;
  };
};

export type MemeSwipeableItem = SwipeableItemBase & {
  isPromo: false;
  hasAudio: boolean;
};

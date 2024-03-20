import type { ChatRoom } from '../Chat';

export type SwipeableItemBase = {
  blurhash: string;
  bucket: string;
  contentUrl: string;
  id: number;
  isLastItem: false;
  meta: string;
  shareUrl: string;
  shareThumbnailUrl: string;
  score: number;
  type: 'image' | 'video';
  tags: Tag[];
  isBookmarked?: boolean;
  bookmarkId?: number;
  platformUrl?: string;
  handleName?: string;
  playbackDuration?: number;
};

export type Tag = {
  id: number;
  name: string;
  tag_type_id: string | null;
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
    chatRoomId: ChatRoom['chatRoomId'];
    hasTooltip: boolean;
  };
  autoplayVideo?: boolean;
  thumbnailUrl: string;
};

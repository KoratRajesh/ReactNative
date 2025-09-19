import { CsNotifMessage } from '@types';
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
  platformMemeCardUrl?: string;
  platformName?: string;
  platformInfo?: string;
  handleName?: string;
  playbackDuration?: number;
  creatorDetails?: CreatorDetails;
  actionMeta?: ActionMeta;
  promoMeta?: PromoMeta;
};

export type PromoMeta = {
  exhaustionLimit?: number;
};
export type ActionMeta = {
  csMessages?: CsNotifMessage[];
};

export type CreatorDetails = {
  rightSwipes?: string;
  profilePhoto?: string;
  totalMemes?: string;
  handleName?: string;
  bio?: string;
  linkedPlatformId?: number;
  linkedPlatformHandleName?: string;
  linkedPlatformRedirectUrl?: string;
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

import type { CamelCasedPropertiesDeep } from 'type-fest';

export type SaveDownloadMemeInteractionAPIPayload = {
  abortSignal?: AbortSignal;
  authToken: string;
  memeId: number;
};

export type SaveDownloadMemeInteractionAPIResponse = {
  success: boolean;
};

export type SaveMemeStatusAPIPayload = {
  abortSignal?: AbortSignal;
  action: 'right' | 'left';
  authToken: string;
  bucket: string;
  memeId: number;
  meta: string;
  shownAt: Date;
};

export type SaveMemeStatusAPIRawResponse = {
  success: boolean;
};

type ContactRaw = {
  contact_name: string;
  contact_no: string;
};

export type SaveShareMemeInteractionAPIPayload = {
  abortSignal?: AbortSignal;
  authToken: string;
  chatroomList?: string[];
  contactList?: CamelCasedPropertiesDeep<ContactRaw>[];
  memeId: number;
  platformId?: number;
  platformName?: string;
  type: 'internal' | 'external';
};

export interface SaveShareMemeInteractionRequestBody {
  chatroom_list?: string[];
  contact_list?: { contact_name: string; contact_no: string }[];
  platform_id?: number;
  share_platform_name?: string;
  type: string;
}

export type SwipeableContentAPIItemBase = {
  bucket: 'user_per_day_exhaustion' | 'top';
  content_blurhash: string;
  content_url: string;
  id: number;
  is_last_post: false;
  meta: string;
  share_url: string;
  type: 'image' | 'video';
};

export type SwipeableContentAPIPayload = {
  abortSignal?: AbortSignal;
  authToken: string;
  hasVideo?: boolean;
};

export type SwipeableContentAPIRawResponse = {
  success: boolean;
  data: SwipeableContentAPIRawResponseItem[];
};

export type SwipeableContentAPIRawResponseItem = PromoRawItem | MemeRawItem;

export type PromoRawItem = SwipeableContentAPIItemBase & {
  is_promo: boolean;
  promo_meta: {
    cta_text: string;
    cta_uri: string;
    cta_icon: string;
  };
};

export type MemeRawItem = SwipeableContentAPIItemBase & {
  has_audio: boolean | null;
  share_with?: Array<{
    chatroom_id: string;
    first_name: string;
    profile_photo: string;
    show_tooltip: boolean;
    user_id: number;
  }> | null;
};

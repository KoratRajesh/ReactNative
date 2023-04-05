type SwipeableContentAPIItemBase = {
  bucket: 'user_per_day_exhaustion' | 'top';
  blur_hash: string;
  content_url: string;
  id: number;
  is_last_post: false;
  meta: string;
  share_url: string;
  type: 'image' | 'video';
};

type PromoRawItem = SwipeableContentAPIItemBase & {
  is_promo: boolean;
  promo_meta: {
    cta_text: string;
    cta_uri: string;
    cta_icon: string;
  };
};

type MemeRawItem = SwipeableContentAPIItemBase & {
  has_audio: boolean | null;
  share_with?: Array<{
    first_name: string;
    profile_photo: string;
    user_id: number;
    chatroom_id: string;
    show_tooltip: boolean;
  }> | null;
};

export type SwipeableContentAPIPayload = {
  abortSignal?: AbortSignal;
  authToken: string;
  hasVideo?: boolean;
};

export type SwipeableContentAPIRawResponseItem = PromoRawItem | MemeRawItem;
export type SwipeableContentAPIRawResponse = {
  success: boolean;
  data: SwipeableContentAPIRawResponseItem[];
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

export type SaveMemeStatusAPIRawResponse = { success: boolean };

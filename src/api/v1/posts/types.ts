type SwipeableMemesAPIItemBase = {
  bucket: string;
  blur_hash: string;
  content_url: string;
  id: number;
  is_last_post: false;
  share_url: string;
  type: 'image' | 'video';
};

type PromoRawItem = SwipeableMemesAPIItemBase & {
  is_promo: boolean;
  promo_meta: {
    cta_text: string;
    cta_uri: string;
    cta_icon: string;
  };
};

type MemeRawItem = SwipeableMemesAPIItemBase & {
  has_audio: boolean | null;
};

export type SwipeableMemesAPIPayload = {
  authToken: string;
  hasVideoMemes?: boolean;
};

export type SwipeableMemesAPIRawResponseItem = PromoRawItem | MemeRawItem;
export type SwipeableMemesAPIRawResponse = {
  success: boolean;
  data: SwipeableMemesAPIRawResponseItem[];
};

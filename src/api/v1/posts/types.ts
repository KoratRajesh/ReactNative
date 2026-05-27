import type { CamelCasedPropertiesDeep } from 'type-fest';
import { CsNotifMessageRaw } from '@types';

export type SaveDownloadMemeInteractionAPIPayload = {
  abortSignal?: AbortSignal;
  authToken: string;
  memeId: number;
};

export type ShareUrlAPIPayload = {
  abortSignal?: AbortSignal;
  authToken: string;
  postId: number;
  platformId: number;
  inviteUrl: string;
};

export type ShareUrlAPIRawResponse = {
  data: {
    share_url: string;
  };
  success: boolean;
};

export type ScreenshotMemeInteractionAPI = {
  abortSignal?: AbortSignal;
  authToken: string;
  memeId: number;
  viewType: string;
};

export type SaveDownloadMemeInteractionAPIResponse = {
  success: boolean;
};

export type SaveMemeStatusAPIPayload = {
  abortSignal?: AbortSignal;
  action: 'right' | 'left' | 'relate' | 'report';
  authToken: string;
  bucket: string;
  memeId: number;
  meta: string;
  screenTime: number;
  tags: Tag[];
  reportReason?: string;
  playbackDuration?: number;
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
  caption?: string;
};

export interface SaveShareMemeInteractionRequestBody {
  chatroom_list?: string[];
  contact_list?: { contact_name: string; contact_no: string }[];
  platform_id?: number;
  share_platform_name?: string;
  type: string;
  caption?: string;
}

export type SwipeableContentAPIItemBase = {
  bucket: 'user_per_day_exhaustion' | 'top';
  content_blurhash: string;
  content_url: string;
  id: number;
  is_last_post: false;
  meta: string;
  share_url: string;
  share_thumbnail_url: string;
  type: 'image' | 'video';
  tags: Tag[];
  score: number;
  platform_url?: string;
  platform_meme_card_url?: string;
  handle_name?: string;
  platform_name?: string;
  platform_info?: string;
  creator_details?: CreatorDetails;
  action_meta?: ActionMetaRaw;
  promo_meta?: PromoMetaRaw;
};

export type PromoMetaRaw = {
  exhaustion_limit?: number;
};
export type ActionMetaRaw = {
  cs_messages?: CsNotifMessageRaw[];
};

export type CreatorDetails = {
  right_swipes?: string;
  profile_photo?: string;
  total_memes?: string;
  handle_name?: string;
  bio?: string;
  linked_platform_id?: number;
  linked_platform_handle_name?: string;
  linked_platform_redirect_url?: string;
};

export type Tag = {
  id: number;
  name: string;
  tag_type_id: string | null;
};

export type SwipeableContentAPIPayload = {
  abortSignal?: AbortSignal;
  authToken: string;
  hasVideo?: boolean;
  memesInCache?: number;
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
  autoplay_video: boolean | undefined;
  thumbnail_url: string;
  playback_duration?: number;
  share_with?: Array<{
    chatroom_id: string;
    first_name: string;
    profile_photo: string;
    show_tooltip: boolean;
    user_id: number;
  }> | null;
};

export type InviteSwipeableContentAPIRawResponse = {
  success: boolean;
  data: {
    session_id: string;
    posts: SwipeableContentAPIRawResponseItem[];
    last_status?: {
      personality_text: string;
      personality_header: string;
      share_count: string;
      launches_in: number;
      session_id: string;
      is_whitelisted_region: boolean;
      vibing_with_count: number;
      invite_for_launch?: {
        state: string;
        copies: {
          SELF: {
            header: string;
            body: string;
            rsvp_text: string;
            wa_me_link: string;
          };
          FRIENDS: {
            header: string;
            body: string;
            rsvp_text: string;
          };
        };
      };
    };
  };
};

export type InviteMemeInteractionResponse = {
  success: boolean;
  data: {
    session_id: string;
    personality_text: string;
    personality_header: string;
    share_count: string;
    launches_in: number;
    is_whitelisted_region: boolean;
    vibing_with_count: number;
    invite_for_launch?: {
      state: string;
      copies: {
        SELF: {
          header: string;
          body: string;
          rsvp_text: string;
          wa_me_link: string;
        };
        FRIENDS: {
          header: string;
          body: string;
          rsvp_text: string;
        };
      };
    };
    open_city_meta?: {
      state: string;
      copies: {
        SELF: {
          header: string;
          body: string;
          rsvp_text: string;
        };
        FRIENDS: {
          header: string;
          body: string;
          rsvp_text: string;
        };
      };
    };
  };
};

export type InviteMemeInteractionProps = {
  authToken: string;
  posts: InviteMemeInteraction[];
  sessionId: string;
};

export type InviteSharePayload = {
  authToken: string;
  platformId: number;
  sessionId: string;
};

export type InviteMemeInteraction = {
  content_blurhash: string;
  content_url: string;
  has_audio: true;
  id: number;
  score: 0;
  status: string;
  tags: [
    {
      id: number;
      name: string;
    }
  ];
  type: string;
};

export type FetchBookmarkPayload = {
  abortSignal?: AbortSignal;
  authToken: string;
  offset: number;
  limit: number;
};

export type FetchBookmarkResponse = {
  success: boolean;
  data: {
    bookmark_id: number;
    post_id: number;
    type: 'video' | 'image';
    content_url: string;
    share_url: string;
    thumbnail_url?: string;
    content_blurhash?: string;
  }[];
};

export type SaveBookmarkPayload = {
  abortSignal?: AbortSignal;
  authToken: string;
  postId: number;
};
export type SaveBookmarkResponse = {
  success: boolean;
  data: {
    bookmark_id: number;
  };
};

export type DeleteBookmarkPayload = {
  abortSignal?: AbortSignal;
  authToken: string;
  bookmarkId: number;
};
export type DeleteBookmarkResponse = {
  success: boolean;
};

export type FetchInsightsPayload = {
  cursor?: string; //   cursor (string, optional): Unix timestamp in seconds (used for pagination)
  direction?: 'next' | 'prev'; // direction (string, optional): "next" or "prev" (default is "next")
  limit: number; //(integer, optional): Number of insights to return (default is 10)
  insights_type?: 'ALL' | 'RELATABLE' | 'NOT_REACTED'; // insights_type (string, optional): "all", "relatable", or "not_reacted"
  fromMatchmaker?: boolean;
};

export interface MemeExhaustPayload {
  authToken: string;
  bucket_name: string;
}

export type FetchPostMetricsPayload = {
  authToken: string;
  postId: number;
};

export type FetchPostMetricsResponse = {
  success: boolean;
  data: {
    bookmark_count: number;
    share_count: number;
  };
};

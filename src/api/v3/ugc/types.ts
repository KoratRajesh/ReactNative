import { MemeverseUgcMemeRaw, NewUgcMeme, ProfileUgcMemeRaw } from '@types';
import { CamelCasedPropertiesDeep } from 'type-fest';
import { MatchUgcMemesRaw } from '../matches/types';

// --------------- Common Responses ---------------
export interface CommonSuccessResponse {
  success: boolean;
}

// --------------- UGC Interaction ---------------
type ContactRaw = {
  contact_name: string;
  contact_no: string;
};

export type DownloadUgcMemePayload = {
  authToken: string;
  memeId: number;
};

export type ShareUrlAPIPayload = {
  authToken: string;
  postId: number;
  platformId: number;
  inviteUrl: string;
};

export type ShareUrlAPIResponse = {
  data: {
    share_url: string;
  };
  success: boolean;
};

export interface SearchHandleNamePayload {
  abortSignal?: AbortSignal;
  authToken: string;
  query: string;
}

export interface SearchHandleNameResponse {
  success: boolean;
  data: boolean;
}

export type SearchTagsPayload = {
  abortSignal?: AbortSignal;
  authToken: string;
  query: string;
  limit: number;
};

export type SearchTag = {
  id: number;
  name: string;
  type: number;
  type_meta: string;
};

export type SearchTagsResponse = {
  success: boolean;
  data: SearchTag[];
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

// --------------- UGC Match ---------------
export type FetchOtherUserUgcMemesPayload = {
  authToken: string;
  offset: number;
  limit: number;
  otherUserId: number;
};

export type FetchOtherUserUgcMemesResponse = {
  success: boolean;
  data: {
    profile_ugc_memes: {
      total_count: number;
      items: MatchUgcMemesRaw[];
    };
  };
};

// --------------- UGC Tags ---------------
export type GetUGCTagsAPIPayload = {
  authToken: string;
  abortSignal?: AbortSignal;
};

export type GetUGCTagsAPIResponse = {
  success: boolean;
  data: UgcTagsRaw;
};

export interface UgcTagsRaw {
  categories: CategoryRaw;
  misc_tags: CommonTagsRaw;
  languages: CommonTagsRaw;
  sports: CommonTagsRaw;
  publish_sections: PublishSectionRaw;
}

export interface PublishSectionRaw {
  header: string;
  header_icon_url?: string;
  seeds: PublishSectionSeedRaw[];
  section_type: string;
}

export type PublishSectionSeedRaw = {
  id: number;
  name: string;
  icon_url?: string;
  label?: string;
};

export interface CategoryRaw {
  header: string;
  sub_header: string;
  seeds: CategorySeedRaw[];
  select_min: number;
  select_max: number;
  section_type: string;
}

export interface CategorySeedRaw {
  id: number;
  name: string;
  type: number;
  type_meta: string;
  url: string;
  groups: GroupRaw[];
}

export interface GroupRaw {
  id: number;
  name: string;
  type: number;
  type_meta: string;
  is_selected?: boolean;
  categoryId: number;
  fromSearch?: boolean;
  memeId?: number;
}
export type CommonTagsRaw = {
  header: string;
  seeds: CommonSeedRaw[];
  select_min: number;
  select_max: number;
  section_type: string;
};
export interface CommonSeedRaw {
  id: number;
  name: string;
  type: number;
  type_meta: string;
  is_selected?: boolean;
}

// --------------- UGC Memes ---------------

export type TogglePublishSectionsPayload = {
  authToken: string;
  memeId: number;
  publish_sections: number[];
  external_tags?: {
    movies: { external_id: number }[];
    tv_shows: { external_id: number }[];
    artists: { external_id: number }[];
  };
  tags?: SingleUploadTag[];
};

export type FetchUgcMemesPayload = {
  authToken: string;
  offset: number;
  limit: number;
  publishSection: number;
};

export type FetchUgcMemesFuncReturnType = {
  profileUgcMemes: {
    totalCount: number;
    items: NewUgcMeme[];
  };
  memeverseUgcMemes: {
    total_count: number;
    items: NewUgcMeme[];
  };
};

export type FetchUgcMemesResponse = {
  success: boolean;
  data: {
    profile_ugc_memes: {
      total_count: number;
      items: ProfileUgcMemeRaw[];
    };
    memeverse_ugc_memes: {
      total_count: number;
      items: MemeverseUgcMemeRaw[];
    };
  };
};
export type PinUgcMemePayload = {
  payload: {
    ugc_meme_id_to_pin: number;
    ugc_meme_id_to_unpin: number;
  };
  authToken: string;
};
export type SingleUploadTag = {
  id: number;
  name: string;
  type: number;
};
export interface UploadMemePayload {
  abortSignal?: AbortSignal;
  authToken: string;
  payload: { user_memes: NewUserMeme[] };
}
export interface NewUserMeme {
  external_tags: {
    movies: { external_id: number }[];
    tv_shows: { external_id: number }[];
    artists: { external_id: number }[];
  };
  tags: SingleUploadTag[];
  media_type: string;
  url: string;
  cloudinary_public_id?: string;
  publish_sections: number[];
  content_blurhash?: string;
}

export type DeleteMemePayload = {
  abortSignal?: AbortSignal;
  authToken: string;
  ugc_meme_ids: number[];
};

// --------------- UGC Profile ---------------
export type GetUGCProfileAPIPayload = {
  authToken: string;
  abortSignal?: AbortSignal;
};

export type UpdateUGCProfileAPIPayload = {
  authToken: string;
  abortSignal?: AbortSignal;
  payload: UpdateUgcProfilePayload;
};

export type GetUGCProfileAPIResponse = {
  success: boolean;
  data: {
    ugc_user: UGCProfileRaw;
  };
};

export type UGCProfileRaw = {
  type: 'UGC_FEATURED_CREATOR' | 'UGC_NORMAL_CREATOR';
  handle_name: string;
  state: string;
  live_memes: number;
  engagement_metrics: {
    right_swipes: string;
    users_reached: string;
  };
  permissions: {
    uploads: {
      image: boolean;
      video: boolean;
    };
    handle_name: boolean;
  };
  badge_url: string;
  default_publish_sections: number[];
};

export type UpdateUgcProfilePayloadRaw = {
  default_publish_sections?: number[]; // list of IDs for which the preference is marked true
  handle_name?: string;
};

// --------------- UGC Tags ---------------
export type UgcTags = CamelCasedPropertiesDeep<UgcTagsRaw>;
export type Category = CamelCasedPropertiesDeep<CategoryRaw>;
export type CategorySeed = CamelCasedPropertiesDeep<CategorySeedRaw>;
export type Group = CamelCasedPropertiesDeep<GroupRaw>;
export type CommonTags = CamelCasedPropertiesDeep<CommonTagsRaw>;
export type CommonSeed = CamelCasedPropertiesDeep<CommonSeedRaw>;
export type PublishSectionSeed =
  CamelCasedPropertiesDeep<PublishSectionSeedRaw>;

// --------------- UGC Profile ---------------
export type UGCProfile = CamelCasedPropertiesDeep<UGCProfileRaw>;
export type PublishSection = CamelCasedPropertiesDeep<PublishSectionRaw>;
export type UpdateUgcProfilePayload =
  CamelCasedPropertiesDeep<UpdateUgcProfilePayloadRaw>;

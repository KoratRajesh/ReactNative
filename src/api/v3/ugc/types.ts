import { CamelCasedPropertiesDeep } from 'type-fest';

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
  publish_sources: PublishSourceRaw;
}

export interface PublishSourceRaw {
  header: string;
  header_icon_url?: string;
  seeds: PublishSourceSeedRaw[];
  section_type: string;
}

export type PublishSourceSeedRaw = {
  id: number;
  name: string;
  title: string;
  icon_url: string;
  description: string;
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

export type UpdateUGCProfileAPIResponse = {
  success: boolean;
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
  publish_sources: ProfilePublishSourceRaw[];
};

export type ProfilePublishSourceRaw = {
  id: number;
  name: string;
  label: string;
  is_selected: boolean;
};
export interface UpdatePublishSourcesPrefRaw {
  id: number;
  is_selected: boolean;
}

export type UpdateUgcProfilePayloadRaw = {
  publish_sources_pref: UpdatePublishSourcesPrefRaw[];
};

// --------------- UGC Tags ---------------
export type UgcTags = CamelCasedPropertiesDeep<UgcTagsRaw>;
export type Category = CamelCasedPropertiesDeep<CategoryRaw>;
export type CategorySeed = CamelCasedPropertiesDeep<CategorySeedRaw>;
export type Group = CamelCasedPropertiesDeep<GroupRaw>;
export type CommonTags = CamelCasedPropertiesDeep<CommonTagsRaw>;
export type CommonSeed = CamelCasedPropertiesDeep<CommonSeedRaw>;
export type PublishSourceSeed = CamelCasedPropertiesDeep<PublishSourceSeedRaw>;

// --------------- UGC Profile ---------------
export type UGCProfile = CamelCasedPropertiesDeep<UGCProfileRaw>;
export type PublishSource = CamelCasedPropertiesDeep<PublishSourceRaw>;
export type UpdatePublishSourcesPref =
  CamelCasedPropertiesDeep<UpdatePublishSourcesPrefRaw>;
export type UpdateUgcProfilePayload =
  CamelCasedPropertiesDeep<UpdateUgcProfilePayloadRaw>;

import { CamelCasedPropertiesDeep } from 'type-fest';

export type RawRecentlySharedUser = {
  external_share_meta: {
    contact_name: string;
    contact_no: string;
    share_platform_id: number;
  };
  internal_share_meta: {
    profile_photo: string;
    share_with_user_id: number;
    user_name: string;
  };
  share_type: 'internal' | 'external';
  updated_at: number;
  user_id: number;
};

export type RecentlySharedUser =
  CamelCasedPropertiesDeep<RawRecentlySharedUser>;

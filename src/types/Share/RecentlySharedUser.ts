import { CamelCasedPropertiesDeep } from 'type-fest';

export type RawRecentlySharedUser = {
  user_id?: number;
  user_name: string;
  share_type: 'internal' | 'external';
  share_platform: string;
  created_at: number;
  updated_at: number;
  contact_no?: string;
  profile_url: string;
  id: number;
};

export type RecentlySharedUser =
  CamelCasedPropertiesDeep<RawRecentlySharedUser>;

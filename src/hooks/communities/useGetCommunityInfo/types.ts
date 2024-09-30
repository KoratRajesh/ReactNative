import { CamelCasedPropertiesDeep } from 'type-fest';

export type CommunityRaw = {
  active_count: string;
  chatroom_id: string;
  chatroom_identifier: string;
  description: string;
  title: string;
  user_photos: string[];
};

export type Community = CamelCasedPropertiesDeep<CommunityRaw>;

import type { CamelCasedPropertiesDeep } from 'type-fest';

interface MediaRaw {
  is_deleted: boolean;
  media_id: string;
  caption: string;
  type: 'image' | 'gif';
  url: string;
}

type Media = CamelCasedPropertiesDeep<MediaRaw>;

export type { Media, MediaRaw };
